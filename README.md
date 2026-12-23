# msg-express-chat-widget

A floating chat bubble for a website. Visitors type a name and chat live with everyone on the page. Messages are saved in MongoDB.

**Live link:** add your Render URL here

## API routes
| Method | Path | What it does |
|---|---|---|
| GET | /api/v1/messages?limit=50 | Returns the latest messages (1 to 50) |

Response shape: `{ "success": true, "message": "...", "data": [] }`

Socket.io events: `join` (name), `message` (text), `typing`.

## How to run
1. `npm install`
2. Copy `.env.example` to `.env` and add your MongoDB Atlas URI
3. `npm start`, then open http://localhost:3000
