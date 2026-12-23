# msg-express-chat-widget

A floating chat bubble for a website. Visitors type a name and chat live with everyone on the page. Messages are saved in MongoDB.

**Live link:** https://msg-express-chat-widget.onrender.com/
(The free Render plan sleeps, so the first open can take about a minute.)

## What it does
- Bubble in the bottom-right corner that opens a chat panel, with an unread count
- Asks for a name once and remembers it
- Shows message time and "someone is typing..."
- Loads the last 50 messages when the panel opens
- The server checks every input, limits messages to 500 characters and stops flooding (5 messages in 10 seconds per socket)

## API routes
| Method | Path | What it does |
|---|---|---|
| GET | /api/v1/messages?limit=50 | Returns the latest messages (limit 1 to 50), oldest first |

Response shape: `{ "success": true, "message": "...", "data": [] }`
Error shape: `{ "success": false, "message": "...", "data": null }`

## Socket.io events
| Event | From | Data | What it does |
|---|---|---|---|
| join | browser | name (text) | Sets the visitor name. Answers with success, message and data |
| message | browser | text | Saves and sends a message to everyone |
| typing | browser | none | Tells the others you are typing |
| message | server | saved message | A new message for everyone |
| typing | server | name | Someone is typing |

## How to run
1. `npm install`
2. Copy `.env.example` to `.env` and add your MongoDB Atlas URI
3. `npm start`, then open http://localhost:3000

## Environment keys
| Key | Meaning |
|---|---|
| PORT | Port number (Render sets it for you) |
| MONGODB_URI | MongoDB connection string |
| CLIENT_ORIGIN | Leave empty when the widget runs on the same site. Set a website address to allow another site to use it |

## Deploy on Render (free)
Build command `npm install`, start command `node src/server.js`, add the keys from `.env.example`.
