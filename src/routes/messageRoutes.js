// Import Express
const express = require('express');

// Import controller
const { getMessages } = require('../controllers/messageController');

// Import validation middleware
const validateQuery = require('../middlewares/validate');

// Import validation schema
const { historySchema } = require('../validators/message');

// Create router
const router = express.Router();

// Route to get chat messages
router.get('/', validateQuery(historySchema), getMessages);

// Export router
module.exports = router;