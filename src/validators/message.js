// Import Zod library
const { z } = require('zod');


// Validate username
const nameSchema = z.string({
    required_error: 'Name is required',
    invalid_type_error: 'Name must be text'
})
.trim()
.min(1, 'Name is required')
.max(30, 'Name must be 30 characters or less');


// Validate chat message
const textSchema = z.string({
    required_error: 'Message is required',
    invalid_type_error: 'Message must be text'
})
.trim()
.min(1, 'Message cannot be empty')
.max(500, 'Message must be 500 characters or less');


// Validate message history limit
const historySchema = z.object({

    limit: z.coerce.number({
        invalid_type_error: 'limit must be a number'
    })
    .int('limit must be a whole number')
    .min(1, 'limit must be at least 1')
    .max(50, 'limit cannot be more than 50')
    .default(50)

});


// Export validation schemas
module.exports = {
    nameSchema,
    textSchema,
    historySchema
};