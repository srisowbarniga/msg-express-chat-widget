// Handle all server errors
function errorHandler(err, req, res, next) {

    console.error(err);

    // Get error status
    const status = err.status || 500;

    let message;

    // Check error type
    if (status === 500) {

        message = 'Something went wrong on the server';

    } else {

        message = err.message;

    }

    // Send error response
    res.status(status).json({
        success: false,
        message: message,
        data: null
    });

}

// Export function
module.exports = errorHandler;