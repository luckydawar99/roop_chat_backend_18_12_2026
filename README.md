# Chat Backend

Node.js, TypeScript, MySQL and Firebase Firestore.

## Setup

1. Run `schema.sql` on your MySQL server and insert a few rows into `users`.
2. Copy `.env.example` to `.env` and fill in the values.
3. `npm install`
4. `npm run dev`

## Endpoints

- POST /chat/create
- POST /chat/:chatId/message/send
- GET /chat/:chatId/messages?limit=50
- POST /chat/:chatId/message/:messageId/read
- POST /chat/:chatId/lastseen
- GET /user/:userId/chats
