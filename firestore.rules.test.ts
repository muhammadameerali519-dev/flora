/**
 * Phase 0 Dirty Dozen Security Rule Verification Matrix for FLORA LUXE
 * Documents and validates the 12 adversarial cases enforced by firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
  enforcedBy: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Order Read/List',
    collection: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow list: if isAdmin()',
  },
  {
    id: 2,
    name: 'Unauthenticated Inquiry Read/List',
    collection: 'inquiries',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow list: if isAdmin()',
  },
  {
    id: 3,
    name: 'Self-Admin Privilege Escalation',
    collection: 'admins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'attacker123', email: 'attacker@example.com', role: 'super_admin' },
    enforcedBy: 'allow create: if isValidId(uid) && isAdmin() ...',
  },
  {
    id: 4,
    name: 'Unverified Email Spoof Attack',
    collection: 'orders',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'request.auth.token.email_verified == true in isBootstrappedAdmin() and isAdmin()',
  },
  {
    id: 5,
    name: 'Shadow / Ghost Field Injection on Order',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'ord-1', isAdmin: true, status: 'Pending' },
    enforcedBy: 'data.keys().hasOnly([...]) in isValidOrder()',
  },
  {
    id: 6,
    name: 'Order Status Bypass on Create',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'ord-2', status: 'Confirmed', total: 5000 },
    enforcedBy: "incoming().status == 'Pending'",
  },
  {
    id: 7,
    name: 'Timestamp Forgery on Inquiry Create',
    collection: 'inquiries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'inq-1', createdAt: '2020-01-01T00:00:00Z' },
    enforcedBy: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 8,
    name: 'Document ID Poisoning',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'bad/id with spaces' },
    enforcedBy: 'isValidId(orderId) matching ^[a-zA-Z0-9_\\-]+$ and <= 128 chars',
  },
  {
    id: 9,
    name: 'String Exhaustion Attack on Inquiry Message',
    collection: 'inquiries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'inq-2', message: 'A'.repeat(2005) },
    enforcedBy: 'data.message.size() <= 2000',
  },
  {
    id: 10,
    name: 'Orphaned Notification Without Order/Inquiry',
    collection: 'notifications',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'notif-1', type: 'order', refId: 'nonexistent', isRead: false },
    enforcedBy: 'existsAfter(/databases/$(database)/documents/orders/$(incoming().refId))',
  },
  {
    id: 11,
    name: 'Non-Admin Product Mutation',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'prod-1', name: 'Fake Product', price: 1 },
    enforcedBy: 'allow create, update, delete: if isValidId(productId) && isAdmin()',
  },
  {
    id: 12,
    name: 'Immutable Field Tampering on Update',
    collection: 'orders',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { orderNumber: 'FL-TAMPERED' },
    enforcedBy: 'incoming().orderNumber == existing().orderNumber && affectedKeys().hasOnly([...])',
  },
];
