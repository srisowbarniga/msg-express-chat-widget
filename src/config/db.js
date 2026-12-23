const mongoose = require('mongoose');

// Connect to MongoDB
async function connectDB() {

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB connected');

}

// Export the function
module.exports = connectDB;