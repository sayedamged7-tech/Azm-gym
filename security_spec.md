# Security Specification — Azm Fitness (Firestore Rules TDD)

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections belongs exclusively to `userId == request.auth.uid`.
2. Users cannot read, list, create, update, or delete any document under another user's `{userId}` path.
3. Unverified email sessions (`request.auth.token.email_verified != true`) are denied writes and private reads.
4. `ownerId` and `createdAt` are immutable after document creation.
5. `createdAt` on create and `updatedAt` on update MUST equal server timestamp `request.time`.
6. No shadow/ghost fields are accepted on create (`hasOnly`) or update (`affectedKeys().hasOnly(...)`).
7. All document IDs (`userId`, `weightId`, `dateId`) pass strict regex and length validation (`isValidId`).
8. All numeric body metrics and array sizes are strictly bounded.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get /users/{userA}`.
2. **Cross-user weight list**: User B attempts `list /users/{userA}/weights`.
3. **Cross-user habit write**: User B attempts `set /users/{userA}/dailyHabits/2026-12-31`.
4. **Identity spoofing on create**: User A creates `/users/{userA}` with `ownerId: "userB"`.
5. **Shadow field on create**: User A creates `/users/{userA}` with extra field `isAdmin: true`.
6. **Shadow field on update**: User A updates `/users/{userA}` with extra field `planOverride: "pro"`.
7. **Immortal field tamper**: User A updates `/users/{userA}` changing `createdAt` or `ownerId`.
8. **Fake timestamp**: User A creates `/users/{userA}/weights/w1` with client timestamp instead of `request.time`.
9. **ID poisoning**: User A creates `/users/{userA}/weights/` with a 500-character ID or spaces/symbols.
10. **Out-of-range value poisoning**: User A updates `/users/{userA}` setting `currentWeightKg: 9999` or `age: -5`.
11. **Unbounded array poisoning**: User A sets `exercisesDoneKeys` with 500 entries (exceeds max 60).
12. **Unverified email write**: User A with `email_verified: false` attempts to write `/users/{userA}`.
