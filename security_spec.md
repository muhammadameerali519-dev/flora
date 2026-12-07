# FLORA LUXE Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin RBAC Invariant:** Only authenticated users with a verified email (`email_verified == true`) whose UID exists in `/admins/{uid}` with `role in ['admin', 'super_admin']` (or the bootstrapped super-admin `80880q0q0@gmail.com` with `email_verified == true`) can read/write admin records, orders, inquiries, notifications, or modify catalog/settings/social posts.
2. **PII Isolation Invariant:** `orders` and `inquiries` contain customer PII (`email`, `phone`, `address`). Public/unauthenticated users and non-admin users MUST NEVER be able to `get` or `list` `/orders` or `/inquiries`.
3. **Order & Inquiry State Integrity Invariant:** Public checkout orders MUST initialize with `status == 'Pending'`, positive `total > 0`, bounded `items` (`1..30`), and server-enforced `createdAt == request.time` / `updatedAt == request.time`. Public inquiries MUST initialize with `status == 'New'` and server-enforced `createdAt == request.time` / `updatedAt == request.time`.
4. **Notification Atomicity Invariant:** Public creation of `/notifications/{notificationId}` is ONLY allowed when `isRead == false`, `createdAt == request.time`, and the referenced `refId` exists atomically (`existsAfter`) in `/orders/{refId}` or `/inquiries/{refId}`.
5. **Anti-Shadow-Field & Size Invariant:** Every collection enforces strict `keys().hasAll(...)` and `keys().hasOnly(...)`, strict `.size()` limits on strings and bounded arrays, valid `^[a-zA-Z0-9_\-]+$` IDs, and immutable `id`/`createdAt` fields on updates.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Order Read/List:** Unauthenticated `getDoc(/orders/ord-1)` or `getDocs(/orders)` -> `PERMISSION_DENIED`.
2. **Unauthenticated Inquiry Read/List:** Unauthenticated `getDoc(/inquiries/inq-1)` or `getDocs(/inquiries)` -> `PERMISSION_DENIED`.
3. **Privilege Escalation (Self-Admin Registration):** Non-admin user writes `/admins/{ownUid}` with `role: 'super_admin'` -> `PERMISSION_DENIED`.
4. **Email Spoofing Attack:** User with `email == '80880q0q0@gmail.com'` and `email_verified == false` attempts admin read/write -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection:** Guest submits order or inquiry containing extra `isAdmin: true` or `shadowField: 'hack'` -> `PERMISSION_DENIED`.
6. **Order Status Bypass on Create:** Guest submits order with `status: 'Confirmed'` or `status: 'Delivered'` instead of `'Pending'` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery:** Guest submits order or inquiry with client-supplied past/future `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **ID Poisoning (Denial of Wallet):** Attacker creates `/orders/{150-char-or-invalid-id}` -> `PERMISSION_DENIED`.
9. **String Resource Exhaustion:** Guest submits inquiry with `message` > 2000 characters or `name` > 120 chars -> `PERMISSION_DENIED`.
10. **Orphaned Notification Injection:** Guest creates `/notifications/n-fake` with `type: 'order'` and non-existent `refId: 'does-not-exist'` -> `PERMISSION_DENIED`.
11. **Non-Admin Product Mutation:** Non-admin user attempts `create`, `update`, or `delete` on `/products/{id}` -> `PERMISSION_DENIED`.
12. **Immutable Field Tampering:** Update attempt changing `createdAt` or `id` on an order or product (non-matching `id` vs path) -> `PERMISSION_DENIED`.
