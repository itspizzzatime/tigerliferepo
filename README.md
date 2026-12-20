# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Local account and application storage

Accounts, application form profiles, hashed session records, profile updates,
claim records, and appointment requests are stored in the local
`src/data/info.json` file. It starts with an empty schema, is recreated if
missing, and is git-ignored. Each store and account has a unique ID.

The premium portal generates estimate statements locally. Claim and appointment
forms only save demo records; they do not contact an insurer or provider, and
the premium estimate does not issue coverage or process payments.

Login and signup events are stored separately in the ignored
`src/data/login_attempts.json`, keyed by event ID and including the account user
ID, email, timestamp, action, and outcome. Password input is deliberately never
copied into this history file: account passwords are stored only as salted scrypt
hashes. Session cookies are HTTP-only, and only hashed session tokens are written
to `info.json`.

This local JSON store is intended for development on one persistent Node.js
instance. Writes are serialized within that process. This is not a shared or
production database: filesystem writes are not durable or coordinated across
serverless or multiple application instances.
Password recovery also requires an email service, which is not configured in
this local-only mode.
