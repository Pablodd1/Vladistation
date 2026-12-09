# Vladistation Kids — Firestore Security Specification

## Data Invariants
1. Every `/families/{familyId}` document belongs strictly to the authenticated, verified Google user whose `request.auth.uid == familyId == data.ownerId`.
2. Non-admin users can only create their own family document with `planTier == 'beta_demo'` and `trialDaysRemaining == 14`, and cannot escalate `planTier` or `trialDaysRemaining` on update.
3. Every `/families/{familyId}/sessions/{sessionId}` document requires the parent `/families/{familyId}` document to exist (`exists(...)`) and `ownerId == familyId == request.auth.uid`.
4. Every `/demoFeedback/{feedbackId}` document requires `ownerId == request.auth.uid` on create and restricts reads to the author or verified founder admin (`jasmelacosta@gmail.com`).
5. All `createdAt` / `updatedAt` timestamps must match `request.time`; `ownerId` and `createdAt` are immutable after creation.

## Dirty Dozen Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-Tenant Family Read**: User B attempts `get` on `/families/userA`.
2. **Owner Spoofing on Create**: User B creates `/families/userB` with `ownerId: "userA"`.
3. **Plan Escalation on Create**: User B creates `/families/userB` with `planTier: "founder"`.
4. **Plan Escalation on Update**: User B updates `/families/userB` changing `planTier` to `"family"`.
5. **Shadow / Ghost Field Injection**: User B updates `/families/userB` adding `isAdmin: true`.
6. **Client Timestamp Forgery**: User B creates `/families/userB` with a backdated `createdAt` instead of `request.time`.
7. **Immutable Field Tampering**: User B updates `/families/userB` changing `createdAt` or `ownerId`.
8. **ID Poisoning**: User B writes to `/families/userB/sessions/<200-char-invalid-id!@#>` with invalid characters.
9. **Orphaned Session Write**: User B writes to `/families/userB/sessions/s1` before `/families/userB` exists.
10. **Array Overflow / DoW**: User B sets `channels` to 50 items (> 20 limit) or `childName` to 500 characters (> 40 limit).
11. **Unverified Admin Email Spoof**: An attacker with `email == "jasmelacosta@gmail.com"` and `email_verified == false` attempts to list `/families` or `/demoFeedback`.
12. **Blanket Feedback Scraping**: User B runs an unfiltered `list` on `/demoFeedback` to read User A's feedback.
