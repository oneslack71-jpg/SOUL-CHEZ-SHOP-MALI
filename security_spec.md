# Security Specification — SOUL CHEZ SHOP

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified Firestore document path is denied for read and write.
2. **Public Catalog Read, Admin-Only Write**: `/products` and `/categories` are readable by storefront visitors (no PII stored). Creation, modification, and deletion require verified admin identity (`isAdmin()`).
3. **Order PII Isolation**: `/orders/{orderId}` contains customer names, phones, WhatsApp numbers, and delivery addresses. `get`, `list`, `update`, and `delete` are strictly restricted to verified admins.
4. **Honest Payment & Order Integrity on Create**: Anyone may submit an order via `/orders/{orderId}` ONLY when:
   - `status == 'pending'`
   - `paymentStatus == 'unverified'` (clients cannot claim payment is verified or order is delivered)
   - `isDemo == false` (unless created by an admin)
   - `items` is a bounded list (`1 <= size <= 30`)
   - `subtotalXof >= 0`, `deliveryFeeXof >= 0`, `totalXof == subtotalXof + deliveryFeeXof`
   - `createdAt == request.time` and `updatedAt == request.time`
5. **Email Verification Gate**: Admin email check requires `request.auth.token.email_verified == true`.
6. **Public Store Settings**: `/settings/store` stores only public non-secret configuration (WhatsApp business number, delivery fees, Mobile Money instructions, social URLs). Only verified admins may write.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Spoofed Admin Email (unverified)**: User with `email: 'oneslack71@gmail.com'`, `email_verified: false` attempts to write `/products/p1`.
2. **Non-Admin Product Create**: Regular signed-in user attempts to create `/products/p2`.
3. **Shadow Field Injection on Product**: Admin attempts to create product with extra field `hacked: true`.
4. **Fake Paid Order on Create**: Anonymous shopper creates order with `paymentStatus: 'verified'`.
5. **Skipped Status Order on Create**: Anonymous shopper creates order with `status: 'delivered'`.
6. **Negative Price/Total Tampering**: Shopper creates order with `totalXof: -5000` or `subtotalXof + deliveryFeeXof != totalXof`.
7. **Forged Timestamp on Order**: Shopper creates order with `createdAt: '2020-01-01T00:00:00Z'` instead of `request.time`.
8. **Customer PII Enumeration (`list`)**: Non-admin authenticated user attempts `list` on `/orders`.
9. **Customer PII Read (`get`)**: Non-admin authenticated user attempts `get` on `/orders/ord1`.
10. **ID Poisoning Attack**: Attacker creates `/orders/` with a 500-character document ID containing invalid characters.
11. **Oversized Order Payload (Denial of Wallet)**: Attacker creates order with `items` length 50 or `notes` length 2000.
12. **Self-Assigned Admin**: Non-admin attempts to write `/admins/{theirUid}`.

## 3. Red Team Audit Matrix
- **Shadow Update Test**: Enforced via `hasAll` + `hasOnly` on every `create`, and `affectedKeys().hasOnly(...)` on every `update` wrapped in `isValid[Entity]()`.
- **Email Spoofing Test**: Enforced via `request.auth.token.email_verified == true` inside `isAdmin()`.
- **PII Blanket Test**: `/orders` has zero non-admin `get` or `list` rules.
- **Query Trust Test**: No `allow list: if isSignedIn();` rules exist. `/orders` list requires `isAdmin()`.
- **Value Poisoning Test**: Every `update` block begins with `isValid[Entity](incoming())` checking types, bounds, and enums.
