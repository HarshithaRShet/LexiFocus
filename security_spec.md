# Security Spec for LexiFocus

## Data Invariants
1. A user can only read and write their own profile document (`/users/{userId}`).
2. A note must always be owned by the user who created it.
3. Users can only list notes where `userId` matches their own authentication ID.
4. Preferences must adhere to allowed enum values and reasonable bounds.
5. `createdAt` fields are immutable after creation.

## The Dirty Dozen Payloads (Target: DENY)
1. Creating a user profile for a different UID.
2. Modifying another user's preferences.
3. Deleting another user's notes.
4. Setting a note's `userId` to someone else's UID.
5. Listing all notes in the collection without a user filter.
6. Injecting a 1MB string into a title field.
7. Modifying `createdAt` field after creation.
8. Updating user profile with fake "isAdmin" claim (if implemented).
9. Creating a note with a non-existent user reference (though here users are created first).
10. Using a 1.5kb string as a document ID.
11. Bypassing enum checks for theme (e.g., setting theme to "hacker-green").
12. Updating `userId` of an existing note to "steal" it or "orphaned" it.

## The Test Runner (firestore.rules.test.ts)
(Logic encapsulated in draft rules)
