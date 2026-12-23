// Validate query parameters
function validateQuery(schema) {

    return function(req, res, next) {

        // Check query parameters
        const result = schema.safeParse(req.query);

        // If validation fails
        if (result.success === false) {

            return res.status(400).json({
                success: false,
                message: result.error.issues[0].message,
                data: null
            });

        }

        // Store validated query
        res.locals.query = result.data;

        // Move to next middleware
        next();

    };

}

// Export function
module.exports = validateQuery;