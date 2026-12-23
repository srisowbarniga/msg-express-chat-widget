const Message = require('../models/Message');

// Get chat messages
async function getMessages(req, res, next) {

    try {

        // Get message limit
        const limit = res.locals.query.limit;

        // Get latest messages from MongoDB
        const messages = await Message.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        // Arrange messages from oldest to newest
        messages.reverse();

        // Send response
        res.json({
            success: true,
            message: 'Messages loaded',
            data: messages
        });

    } catch (error) {

        next(error);

    }

}

// Export function
module.exports = { getMessages };