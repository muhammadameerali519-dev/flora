import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  Product,
  CustomerOrder,
  CustomerInquiry,
  OrderStatus,
  CollectionItem,
  SocialPost,
  SiteSettings,
  AdminNotification,
} from '../types';
import { OperationType, handleFirestoreError } from './firebaseErrors';

// Helper to recursively remove undefined values before Firestore writes
// Only recurses into plain objects so FieldValue sentinels (serverTimestamp) and Timestamps stay intact
function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (
    obj !== null &&
    typeof obj === 'object' &&
    Object.getPrototypeOf(obj) === Object.prototype
  ) {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined) {
        result[k] = stripUndefined(v);
      }
    }
    return result as T;
  }
  return obj;
}

export function formatFirestoreDate(val: unknown): string {
  if (!val) {
    return new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  if (typeof val === 'string') return val;
  if (val instanceof Timestamp) {
    return val.toDate().toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    const secs = (val as { seconds: number }).seconds;
    return new Date(secs * 1000).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return String(val);
}

// =====================================================================
// PRODUCTS
// =====================================================================
export function subscribeToProducts(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'products';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...data,
          id: d.id,
        } as Product;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

function sanitizeProductFields(product: Partial<Product>) {
  return {
    ...product,
    ...(product.name !== undefined ? { name: product.name.trim().slice(0, 150) } : {}),
    ...(product.tagline !== undefined ? { tagline: product.tagline.trim().slice(0, 250) } : {}),
    ...(product.materials !== undefined ? { materials: product.materials.trim().slice(0, 300) } : {}),
    ...(product.description !== undefined ? { description: product.description.trim().slice(0, 3000) } : {}),
    ...(product.badge !== undefined ? { badge: product.badge.trim().slice(0, 40) } : {}),
    ...(product.details !== undefined ? { details: product.details.slice(0, 20) } : {}),
    ...(product.images !== undefined ? { images: product.images.slice(0, 10) } : {}),
    ...(product.colors !== undefined ? { colors: product.colors.slice(0, 15) } : {}),
    ...(product.sizes !== undefined ? { sizes: product.sizes.slice(0, 15) } : {}),
  };
}

export async function createProductDoc(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const payload = stripUndefined({
      ...sanitizeProductFields(product),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'products', product.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductDoc(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const { id: _id, createdAt: _createdAt, ...mutableFields } = product as Product & {
      createdAt?: unknown;
    };
    void _id;
    void _createdAt;
    const payload = stripUndefined({
      ...sanitizeProductFields(mutableFields),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'products', product.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductDoc(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAllProductsBatch(productIds: string[]): Promise<void> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    productIds.forEach((id) => {
      batch.delete(doc(db, 'products', id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =====================================================================
// ORDERS (Guest atomic create + notification; Admin read/update/delete)
// =====================================================================
export function subscribeToOrders(
  onData: (orders: CustomerOrder[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'orders';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...data,
          id: d.id,
          createdAt: formatFirestoreDate(data.createdAt),
        } as CustomerOrder;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createOrderWithNotification(
  orderData: Omit<CustomerOrder, 'id' | 'createdAt' | 'status'>
): Promise<CustomerOrder> {
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const notifId = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `orders/${orderId}`;

  // Sanitize cart items to ensure compact payload under strict rules
  const compactItems = orderData.items.slice(0, 30).map((item) =>
    stripUndefined({
      product: {
        id: item.product.id,
        name: item.product.name.slice(0, 150),
        category: item.product.category,
        price: item.product.price,
        images: item.product.images.slice(0, 1),
      },
      quantity: item.quantity,
      selectedColor: item.selectedColor,
      selectedSize: item.selectedSize,
    })
  );

  const orderDocPayload = stripUndefined({
    id: orderId,
    orderNumber: orderData.orderNumber,
    customerName: orderData.customerName.trim().slice(0, 120),
    phone: orderData.phone.trim().slice(0, 30),
    email: orderData.email.trim().slice(0, 160),
    city: orderData.city.trim().slice(0, 80),
    address: orderData.address.trim().slice(0, 400),
    specialInstructions: orderData.specialInstructions?.trim()
      ? orderData.specialInstructions.trim().slice(0, 500)
      : undefined,
    items: compactItems,
    total: Number(orderData.total),
    paymentMethod: orderData.paymentMethod.trim().slice(0, 80),
    status: 'Pending' as OrderStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const notifDocPayload = {
    id: notifId,
    type: 'order',
    title: `New Order #${orderData.orderNumber}`,
    message: `${orderData.customerName.trim().slice(0, 60)} placed an order for Rs. ${Number(orderData.total).toLocaleString()} (${orderData.city})`,
    refId: orderId,
    isRead: false,
    createdAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), orderDocPayload);
    batch.set(doc(db, 'notifications', notifId), notifDocPayload);
    await batch.commit();

    return {
      ...orderData,
      id: orderId,
      createdAt: formatFirestoreDate(null),
      status: 'Pending',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderStatusDoc(orderId: string, status: OrderStatus): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAllOrdersBatch(orderIds: string[]): Promise<void> {
  const path = 'orders';
  try {
    const batch = writeBatch(db);
    orderIds.forEach((id) => {
      batch.delete(doc(db, 'orders', id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =====================================================================
// INQUIRIES (Guest atomic create + notification; Admin read/update/delete)
// =====================================================================
export function subscribeToInquiries(
  onData: (inquiries: CustomerInquiry[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'inquiries';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...data,
          id: d.id,
          createdAt: formatFirestoreDate(data.createdAt),
        } as CustomerInquiry;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createInquiryWithNotification(
  inquiryData: Omit<CustomerInquiry, 'id' | 'createdAt' | 'status'>
): Promise<CustomerInquiry> {
  const inquiryId = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const notifId = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `inquiries/${inquiryId}`;

  const inquiryDocPayload = {
    id: inquiryId,
    name: inquiryData.name.trim().slice(0, 120),
    phone: inquiryData.phone.trim().slice(0, 30),
    email: inquiryData.email.trim().slice(0, 160),
    message: inquiryData.message.trim().slice(0, 2000),
    status: 'New' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const notifDocPayload = {
    id: notifId,
    type: 'inquiry',
    title: `New Client Inquiry from ${inquiryData.name.trim().slice(0, 50)}`,
    message: inquiryData.message.trim().slice(0, 180),
    refId: inquiryId,
    isRead: false,
    createdAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'inquiries', inquiryId), inquiryDocPayload);
    batch.set(doc(db, 'notifications', notifId), notifDocPayload);
    await batch.commit();

    return {
      ...inquiryData,
      id: inquiryId,
      createdAt: formatFirestoreDate(null),
      status: 'New',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateInquiryStatusDoc(
  id: string,
  status: 'New' | 'In Progress' | 'Resolved'
): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryDoc(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =====================================================================
// NOTIFICATIONS (Admin read / mark read / delete)
// =====================================================================
export function subscribeToNotifications(
  onData: (items: AdminNotification[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'notifications';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...data,
          id: d.id,
          createdAt: formatFirestoreDate(data.createdAt),
        } as AdminNotification;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function markNotificationReadDoc(id: string, isRead = true): Promise<void> {
  const path = `notifications/${id}`;
  try {
    await updateDoc(doc(db, 'notifications', id), { isRead });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteNotificationDoc(id: string): Promise<void> {
  const path = `notifications/${id}`;
  try {
    await deleteDoc(doc(db, 'notifications', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =====================================================================
// SITE SETTINGS, COLLECTIONS & SOCIAL GALLERY
// =====================================================================
export function subscribeToSiteSettings(
  onData: (settings: SiteSettings | null) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'settings/site';
  return onSnapshot(
    doc(db, 'settings', 'site'),
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as SiteSettings);
      } else {
        onData(null);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveSiteSettingsDoc(settings: SiteSettings): Promise<void> {
  const path = 'settings/site';
  try {
    const payload = stripUndefined({
      brandIdentity: settings.brandIdentity.trim().slice(0, 150),
      whatsappNumber: settings.whatsappNumber.trim().slice(0, 30),
      deliveryCoverage: settings.deliveryCoverage.trim().slice(0, 150),
      paymentPreference: settings.paymentPreference.trim().slice(0, 150),
      instagramHandle: settings.instagramHandle.trim().slice(0, 80),
      tiktokHandle: settings.tiktokHandle.trim().slice(0, 80),
      ceoName: settings.ceoName.trim().slice(0, 120),
      announcementText: settings.announcementText?.trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'settings', 'site'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToSocialPosts(
  onData: (posts: SocialPost[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'socialPosts';
  const q = query(collection(db, path), orderBy('order', 'asc'), limit(20));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        ...d.data(),
        id: d.id,
      })) as SocialPost[];
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function upsertSocialPostDoc(post: SocialPost): Promise<void> {
  const path = `socialPosts/${post.id}`;
  try {
    await setDoc(doc(db, 'socialPosts', post.id), {
      id: post.id,
      handle: post.handle.trim().slice(0, 60),
      image: post.image.trim().slice(0, 1000),
      caption: post.caption.trim().slice(0, 500),
      likes: post.likes.trim().slice(0, 20),
      order: Number(post.order) || 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSocialPostDoc(postId: string): Promise<void> {
  const path = `socialPosts/${postId}`;
  try {
    await deleteDoc(doc(db, 'socialPosts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCollectionsOnce(): Promise<CollectionItem[]> {
  const path = 'collections';
  try {
    const q = query(collection(db, path), orderBy('order', 'asc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as CollectionItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
