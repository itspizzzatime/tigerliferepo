# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Local account and application storage

Account credentials and application profiles are stored in `src/data/info.json`.
Passwords are persisted as salted scrypt hashes, and authenticated sessions use
HTTP-only cookies. The generated database file is git-ignored and should not be
committed. This JSON-file store is intended for a single persistent Node.js
instance; use a managed database before deploying to serverless or multi-instance
hosting, where local filesystem writes are not durable or shared.
