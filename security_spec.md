# Security Specification — Muzakir Study Platform

## 1. Data Invariants
1. Every document under `/users/{userId}` belongs exclusively to `request.auth.uid == userId` with verified email (`request.auth.token.email_verified == true`) for writes.
2. No user can list `/users`, read another user's profile/email (PII isolation), or mutate immutable fields (`ownerId`, `email`, `sessionId`, `createdAt`).
3. A `StudySessionDoc` cannot exist without an existing parent `/users/{userId}` document.
4. A `StudyQuizDoc` or `StudyDeckDoc` cannot exist without an existing parent `/users/{userId}/sessions/{sessionId}` document.
5. All `createdAt` / `updatedAt` timestamps must equal `request.time`.
6. Every string and list enforces strict `.size()` bounds; raw PDF base64 binaries are never stored in Firestore.
7. Every `allow update` executes its `isValid[Entity]` helper and restricts changes via `affectedKeys().hasOnly(...)`.
8. Every `allow list` enforces `resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **Cross-user profile read**: User B calls `get('/users/userA')`.
2. **Email spoof on signup**: User A creates `/users/userA` with `email: 'other@example.com'`.
3. **Unverified email write**: User A with `email_verified: false` attempts to create a study session.
4. **Shadow field injection**: User A creates a session with extra field `isAdmin: true`.
5. **Owner ID spoofing**: User A creates a session with `ownerId: 'userB'`.
6. **Orphaned quiz**: User A creates `/users/userA/sessions/nonexistent/quizzes/q1`.
7. **ID poisoning**: User A creates a session with a 200-char ID or invalid chars (`../bad`).
8. **Value poisoning on update**: User A updates `bestScorePct: 9999` or `title: 12345`.
9. **Client timestamp forgery**: User A sets `createdAt: Timestamp(2020, 1, 1)` instead of `serverTimestamp()`.
10. **Immutable field tampering**: User A changes `sessionId` or `createdAt` on an existing quiz.
11. **Oversized array**: User A writes 100 items to `summaryPoints` (limit is 30).
12. **Blanket list scraping**: User B lists `/users/userA/sessions`.
