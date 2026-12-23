// Load environment variables
require('dotenv').config();

// Import packages
const path = require('path');
const http = require('http');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');

// Import project files
const connectDB = require('./config/db');
const messageRoutes = require('./routes/messageRoutes');
const chatSocket = require('./controllers/chatSocket');
const errorHandler = require('./middlewares/errorHandler');


// Create Express app
const app = express();

// Create HTTP server
const server = http.createServer(app);

// Set allowed frontend origin
const origin = process.env.CLIENT_ORIGIN || false;

// Create Socket.IO server
const io = new Server(server, {
    cors: {
        origin: origin
    },
    maxHttpBufferSize: 10000
});


// Middleware

app.set('trust proxy', 1);

// Security
app.use(helmet());

// Allow frontend requests
app.use(cors({
    origin: origin
}));

// Read JSON data
app.use(express.json({
    limit: '10kb'
}));

// Serve frontend files
app.use(express.static(path.join(__dirname, '..', 'public')));


// Limit API requests
const apiLimiter = rateLimit({

    windowMs: 60000,

    limit: 60,

    message: {
        success: false,
        message: 'Too many requests. Try again in a minute.',
        data: null
    }

});

app.use('/api', apiLimiter);


// API Routes
app.use('/api/v1/messages', messageRoutes);


// Handle unknown API routes
app.use('/api', function(req, res) {

    res.status(404).json({
        success: false,
        message: 'Route not found',
        data: null
    });

});


// Error handling
app.use(errorHandler);


// Start Socket.IO chat
chatSocket(io);


// Server port
const PORT = process.env.PORT || 3000;


// Start server
async function startServer() {

    try {

        // Connect MongoDB
        await connectDB();

        // Start HTTP server
        server.listen(PORT, function() {

            console.log('Server running on port ' + PORT);

        });

    } catch (error) {

        console.error('Could not start:', error.message);

        process.exit(1);

    }

}


// Call the function
startServer();