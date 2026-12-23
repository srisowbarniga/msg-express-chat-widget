const mongoose = require('mongoose');

// Create message schema
const messageSchema = new mongoose.Schema({

    // Username
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 30
    },

    // Chat message
    text: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    }

}, {
    timestamps: true
});

// Create Message model
const Message = mongoose.model('Message', messageSchema);

// Export model
module.exports = Message;