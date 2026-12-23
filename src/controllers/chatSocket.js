const Message = require('../models/Message');
const { nameSchema, textSchema } = require('../validators/message');

// Maximum 5 messages in 10 seconds
const MAX_MESSAGES = 5;
const WINDOW_MS = 10000;

function chatSocket(io) {

    io.on('connection', function(socket) {

        let sentTimes = [];

        // Send response to user
        function reply(ack, success, message, data = null) {

            if (typeof ack === 'function') {
                ack({
                    success: success,
                    message: message,
                    data: data
                });
            }
        }

        // Join chat
        socket.on('join', function(name, ack) {

            const result = nameSchema.safeParse(name);

            if (result.success === false) {
                reply(ack, false, result.error.issues[0].message);
                return;
            }

            socket.data.name = result.data;

            reply(ack, true, 'Joined', {
                name: result.data
            });

        });

        // Send message
        socket.on('message', async function(text, ack) {

            // Check username
            if (!socket.data.name) {
                reply(ack, false, 'Please enter your name first');
                return;
            }

            // Check message
            const result = textSchema.safeParse(text);

            if (result.success === false) {
                reply(ack, false, result.error.issues[0].message);
                return;
            }

            // Message limit
            const now = Date.now();

            sentTimes = sentTimes.filter(function(time) {
                return now - time < WINDOW_MS;
            });

            if (sentTimes.length >= MAX_MESSAGES) {
                reply(ack, false, 'Too many messages. Wait a few seconds.');
                return;
            }

            sentTimes.push(now);

            // Save message
            try {

                const saved = await Message.create({
                    name: socket.data.name,
                    text: result.data
                });

                // Send message to everyone
                io.emit('message', saved);

                reply(ack, true, 'Sent', saved);

            } catch (error) {

                console.log(error);

                reply(ack, false, 'Could not save the message');

            }

        });

        // Typing indicator
        socket.on('typing', function() {

            if (socket.data.name) {
                socket.broadcast.emit('typing', socket.data.name);
            }

        });

    });

}

module.exports = chatSocket;