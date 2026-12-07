import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  Product,
  CartItem,
  CustomerOrder,
  CustomerInquiry,
  OrderStatus,
  SocialPost,
  SiteSettings,
  AdminNotification,
} from '../types';
import { SOCIAL_POSTS as DEFAULT_SOCIAL_POSTS } from '../data/products';
import {
  AdminProfile,
  subscribeAuthState,
  loginWithGoogleAdmin,
  loginWithEmailAdmin,
  resetAdminPassword,
  logoutAdmin,
} from '../services/authService';
import {
  subscribeToProducts,
  createProductDoc,
  updateProductDoc,
  deleteProductDoc,
  deleteAllProductsBatch,
  subscribeToOrders,
  createOrderWithNotification,
  updateOrderStatusDoc,
  deleteAllOrdersBatch,
  subscribeToInquiries,
  createInquiryWithNotification,
  updateInquiryStatusDoc,
  deleteInquiryDoc,
  subscribeToNotifications,
  markNotificationReadDoc,
  deleteNotificationDoc,
  subscribeToSiteSettings,
  saveSiteSettingsDoc,
  subscribeToSocialPosts,
  upsertSocialPostDoc,
  deleteSocialPostDoc,
} from '../services/firestoreService';

export interface Toast {
  id: string;
  message: string;
  subtext?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandIdentity: 'FLORA LUXE (International Luxury House)',
  whatsappNumber: '+92 326 4238154',
  deliveryCoverage: 'Nationwide Pakistan (100% Coverage)',
  paymentPreference: 'Advance Payment & Wire Transfer',
  instagramHandle: '@flora.luxe44',
  tiktokHandle: '@flora.luxe44',
  ceoName: 'Founder & CEO Noor Bajwa',
  announcementText: 'FOR MORE PRODUCTS CONTACT ON WHATSAPP: +92 326 4238154',
};

interface ShopContextType {
  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, selectedColor?: string, selectedSize?: string) => void;
  removeFromCart: (productId: string, selectedColor?: string, selectedSize?: string) => void;
  updateCartQuantity: (productId: string, quantity: number, selectedColor?: string, selectedSize?: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;

  // Modals & Navigation
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  lastConfirmedOrder: { orderId: string; items: CartItem[]; total: number } | null;
  setLastConfirmedOrder: (order: { orderId: string; items: CartItem[]; total: number } | null) => void;

  // Toast
  toasts: Toast[];
  showToast: (message: string, subtext?: string) => void;

  // Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedCategoryFilter: string;
  setSelectedCategoryFilter: (cat: string) => void;
  navigateToShopCategory: (category: string) => void;

  // Products (Cloud Firestore)
  products: Product[];
  isCatalogLoading: boolean;
  updateProduct: (updated: Product) => Promise<void>;
  addProduct: (newProduct: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  clearAllProducts: () => Promise<void>;

  // Orders (Cloud Firestore)
  orders: CustomerOrder[];
  addCustomerOrder: (order: Omit<CustomerOrder, 'id' | 'createdAt' | 'status'>) => Promise<CustomerOrder>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  clearAllOrders: () => Promise<void>;

  // Inquiries (Cloud Firestore)
  inquiries: CustomerInquiry[];
  addInquiry: (inquiry: Omit<CustomerInquiry, 'id' | 'createdAt' | 'status'>) => Promise<CustomerInquiry>;
  updateInquiryStatus: (id: string, status: 'New' | 'In Progress' | 'Resolved') => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;

  // Social Gallery & Website Settings (Cloud Firestore)
  socialPosts: SocialPost[];
  upsertSocialPost: (post: SocialPost) => Promise<void>;
  deleteSocialPost: (postId: string) => Promise<void>;
  siteSettings: SiteSettings;
  saveSiteSettings: (settings: SiteSettings) => Promise<void>;

  // Admin Notifications (Cloud Firestore)
  notifications: AdminNotification[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string, isRead?: boolean) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;

  // Firebase Auth & RBAC
  authReady: boolean;
  adminUser: User | null;
  adminProfile: AdminProfile | null;
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  isAdminLoggedIn: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  adminLogout: () => Promise<void>;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

const DEFAULT_FALLBACK_SOCIAL: SocialPost[] = DEFAULT_SOCIAL_POSTS.map((p, idx) => ({
  id: p.id,
  handle: p.handle,
  image: p.image,
  caption: p.caption,
  likes: p.likes,
  order: idx,
}));

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Catalog state synced from Firestore
  const [products, setProducts] = useState<Product[]>([]);
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(true);

  // Cart & Wishlist persisted locally for guest shopping convenience
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('flora_luxe_cart_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('flora_luxe_wishlist_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Admin-protected collections (populated only when authenticated as verified Admin)
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);

  // Public content collections synced from Firestore
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>(DEFAULT_FALLBACK_SOCIAL);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  // Firebase Auth state
  const [authReady, setAuthReady] = useState(false);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const isAdminLoggedIn = Boolean(authReady && adminUser && adminProfile);

  // Modals & UI state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<{
    orderId: string;
    items: CartItem[];
    total: number;
  } | null>(null);

  const showToast = (message: string, subtext?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, subtext }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  // 1. Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = subscribeAuthState((user, profile) => {
      setAdminUser(user);
      setAdminProfile(profile);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // 2. Subscribe to public storefront catalog, social posts, and site settings
  useEffect(() => {
    const unsubProducts = subscribeToProducts(
      (items) => {
        setProducts(items);
        setIsCatalogLoading(false);
      },
      (err) => {
        console.error('Products stream error:', err);
        setIsCatalogLoading(false);
      }
    );

    const unsubSocial = subscribeToSocialPosts(
      (items) => {
        if (items.length > 0) {
          setSocialPosts(items);
        } else {
          setSocialPosts(DEFAULT_FALLBACK_SOCIAL);
        }
      },
      (err) => {
        console.warn('Social posts listener fallback active:', err.message);
      }
    );

    const unsubSettings = subscribeToSiteSettings(
      (settings) => {
        if (settings) {
          setSiteSettings(settings);
        }
      },
      (err) => {
        console.warn('Site settings listener notice:', err.message);
      }
    );

    return () => {
      unsubProducts();
      unsubSocial();
      unsubSettings();
    };
  }, []);

  // 3. Subscribe to Admin-only PII collections ONLY when authReady && verified admin
  useEffect(() => {
    if (!authReady || !isAdminLoggedIn) {
      setOrders([]);
      setInquiries([]);
      setNotifications([]);
      return;
    }

    const unsubOrders = subscribeToOrders(
      (items) => setOrders(items),
      (err) => console.error('Orders subscription error:', err)
    );

    const unsubInquiries = subscribeToInquiries(
      (items) => setInquiries(items),
      (err) => console.error('Inquiries subscription error:', err)
    );

    const unsubNotifications = subscribeToNotifications(
      (items) => setNotifications(items),
      (err) => console.error('Notifications subscription error:', err)
    );

    return () => {
      unsubOrders();
      unsubInquiries();
      unsubNotifications();
    };
  }, [authReady, isAdminLoggedIn]);

  // Persist local cart & wishlist
  useEffect(() => {
    try {
      localStorage.setItem('flora_luxe_cart_v2', JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('flora_luxe_wishlist_v2', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  // Cart Actions
  const addToCart = (
    product: Product,
    quantity = 1,
    selectedColor?: string,
    selectedSize?: string
  ) => {
    const color = selectedColor || (product.colors && product.colors[0]?.name);
    const size = selectedSize || (product.sizes && product.sizes[0]);

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedColor === color &&
          item.selectedSize === size
      );

      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }
      return [...prev, { product, quantity, selectedColor: color, selectedSize: size }];
    });

    showToast('Added to Shopping Bag', `${product.name} (${quantity})`);
  };

  const removeFromCart = (
    productId: string,
    selectedColor?: string,
    selectedSize?: string
  ) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.selectedColor === selectedColor &&
            item.selectedSize === selectedSize
          )
      )
    );
  };

  const updateCartQuantity = (
    productId: string,
    quantity: number,
    selectedColor?: string,
    selectedSize?: string
  ) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedColor, selectedSize);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (
          item.product.id === productId &&
          item.selectedColor === selectedColor &&
          item.selectedSize === selectedSize
        ) {
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    const exists = wishlist.includes(productId);
    const product = products.find((p) => p.id === productId);
    if (exists) {
      setWishlist((prev) => prev.filter((id) => id !== productId));
      showToast('Removed from Wishlist', product?.name);
    } else {
      setWishlist((prev) => [...prev, productId]);
      showToast('Saved to Wishlist', product?.name);
    }
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const navigateToShopCategory = (category: string) => {
    setSelectedCategoryFilter(category);
    setActiveTab('shop');
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Firestore Product Mutations
  const addProduct = async (newProduct: Product) => {
    await createProductDoc(newProduct);
    showToast('Product Saved to Cloud', `${newProduct.name} published live`);
  };

  const updateProduct = async (updated: Product) => {
    await updateProductDoc(updated);
    showToast('Catalog Updated', `${updated.name} synced to Firestore`);
  };

  const deleteProduct = async (productId: string) => {
    const target = products.find((p) => p.id === productId);
    await deleteProductDoc(productId);
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    setWishlist((prev) => prev.filter((id) => id !== productId));
    showToast('Product Deleted', target ? `${target.name} removed from catalog` : 'Item removed');
  };

  const clearAllProducts = async () => {
    const ids = products.map((p) => p.id);
    if (ids.length === 0) return;
    await deleteAllProductsBatch(ids);
    setCart([]);
    setWishlist([]);
    showToast('Catalog Cleared', 'All products removed from Firestore');
  };

  // Firestore Order Mutations
  const addCustomerOrder = async (
    orderData: Omit<CustomerOrder, 'id' | 'createdAt' | 'status'>
  ): Promise<CustomerOrder> => {
    return await createOrderWithNotification(orderData);
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatusDoc(orderId, status);
    showToast('Order Status Updated', `Status set to ${status}`);
  };

  const clearAllOrders = async () => {
    const ids = orders.map((o) => o.id);
    if (ids.length === 0) return;
    await deleteAllOrdersBatch(ids);
    showToast('Orders Cleared', 'All order records removed');
  };

  // Firestore Inquiry Mutations
  const addInquiry = async (
    data: Omit<CustomerInquiry, 'id' | 'createdAt' | 'status'>
  ): Promise<CustomerInquiry> => {
    return await createInquiryWithNotification(data);
  };

  const updateInquiryStatus = async (
    id: string,
    status: 'New' | 'In Progress' | 'Resolved'
  ) => {
    await updateInquiryStatusDoc(id, status);
    showToast('Inquiry Updated', `Status marked as ${status}`);
  };

  const deleteInquiry = async (id: string) => {
    await deleteInquiryDoc(id);
    showToast('Inquiry Deleted', 'Record removed from Firestore');
  };

  // Social Gallery & Settings Mutations
  const upsertSocialPost = async (post: SocialPost) => {
    await upsertSocialPostDoc(post);
    showToast('Gallery Updated', 'Social post saved to Firestore');
  };

  const deleteSocialPost = async (postId: string) => {
    await deleteSocialPostDoc(postId);
    showToast('Gallery Post Deleted', 'Post removed from Firestore');
  };

  const saveSiteSettings = async (settings: SiteSettings) => {
    await saveSiteSettingsDoc(settings);
    showToast('Maison Settings Saved', 'Configuration updated in Firestore');
  };

  // Notifications Mutations
  const markNotificationRead = async (id: string, isRead = true) => {
    await markNotificationReadDoc(id, isRead);
  };

  const deleteNotification = async (id: string) => {
    await deleteNotificationDoc(id);
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  // Firebase Auth Handlers
  const loginWithGoogle = async () => {
    const { profile } = await loginWithGoogleAdmin();
    setAdminProfile(profile);
    showToast('Welcome, Administrator', `Signed in as ${profile.email}`);
  };

  const loginWithEmail = async (email: string, pass: string) => {
    const { profile } = await loginWithEmailAdmin(email, pass);
    setAdminProfile(profile);
    showToast('Welcome, Administrator', `Signed in as ${profile.email}`);
  };

  const sendPasswordReset = async (email: string) => {
    await resetAdminPassword(email);
    showToast('Reset Email Sent', `Check ${email} for password reset instructions`);
  };

  const adminLogout = async () => {
    await logoutAdmin();
    setAdminProfile(null);
    showToast('Signed Out', 'Admin session ended securely');
  };

  return (
    <ShopContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        wishlist,
        toggleWishlist,
        isInWishlist,
        isWishlistOpen,
        setIsWishlistOpen,
        selectedProduct,
        setSelectedProduct,
        isSearchOpen,
        setIsSearchOpen,
        searchQuery,
        setSearchQuery,
        isCheckoutOpen,
        setIsCheckoutOpen,
        lastConfirmedOrder,
        setLastConfirmedOrder,
        toasts,
        showToast,
        activeTab,
        setActiveTab,
        selectedCategoryFilter,
        setSelectedCategoryFilter,
        navigateToShopCategory,
        products,
        isCatalogLoading,
        updateProduct,
        addProduct,
        deleteProduct,
        clearAllProducts,
        orders,
        addCustomerOrder,
        updateOrderStatus,
        clearAllOrders,
        inquiries,
        addInquiry,
        updateInquiryStatus,
        deleteInquiry,
        socialPosts,
        upsertSocialPost,
        deleteSocialPost,
        siteSettings,
        saveSiteSettings,
        notifications,
        unreadNotificationsCount,
        markNotificationRead,
        deleteNotification,
        authReady,
        adminUser,
        adminProfile,
        isAdminOpen,
        setIsAdminOpen,
        isAdminLoggedIn,
        loginWithGoogle,
        loginWithEmail,
        sendPasswordReset,
        adminLogout,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
