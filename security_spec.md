# Security Specification — A Little Story About Us

## 1. Data Invariants
1. A visitor (`Aca`) can create a single response document under `/responses/{responseId}` only when `responseId` matches `^[a-zA-Z0-9_-]{12,128}$`, `submittedAt == request.time`, `isRead == false`, and all schema constraints hold.
2. Visitors can NEVER `get`, `list`, `update`, or `delete` `/responses/{responseId}` documents.
3. Only a verified admin (`email_verified == true` and `email == 'nayjazzlyn@gmail.com'` or an existing `/admins/{uid}` record) can read, update (`isRead` only), or delete `/responses/{responseId}`.
4. `choice == 'YES'` forbids non-empty `notReadyResponse` and requires at least one non-empty YES field (`wishlist`, `firstActivity`, or `personalMessage`).
5. `choice == 'NOT_READY'` forbids non-empty `wishlist` or `firstActivity` and requires non-empty `notReadyResponse`.
6. Every string field is strictly bounded in `.size()` to prevent resource exhaustion.
7. `isRead` must be a boolean and is strictly `false` on document creation.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read**: Visitor calls `getDoc(doc(db, 'responses', 'resp_1234567890'))`.
2. **Unauthenticated list**: Visitor calls `getDocs(collection(db, 'responses'))`.
3. **Unverified admin email**: Auth token has `email: 'nayjazzlyn@gmail.com'` with `email_verified: false` reading `/responses`.
4. **Non-admin signed-in user read**: Authenticated user `other@example.com` calls `getDocs(collection(db, 'responses'))`.
5. **Shadow field injection**: Visitor creates response with extra field `isAdmin: true`.
6. **ID poisoning**: Visitor creates `/responses/bad!id` or 200-char ID.
7. **ID mismatch**: Document ID `resp_aaaaaaaaaaaa` while `data.responseId` is `resp_bbbbbbbbbbbb`.
8. **Client timestamp forgery**: `submittedAt` set to a client `Date` instead of `serverTimestamp()`.
9. **Invalid choice enum**: `choice: 'MAYBE'` instead of `'YES'` or `'NOT_READY'`.
10. **Oversized string**: `wishlist` with 2,500 characters (`> 2000`).
11. **Cross-branch state mismatch**: `choice: 'NOT_READY'` with empty `notReadyResponse` and non-empty `wishlist`.
12. **Self-assigned admin**: Non-admin user tries to write `/admins/{request.auth.uid}`.
