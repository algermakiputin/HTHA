/**
 * Middleware to validate request data against a Joi schema.
 * @param {Object} schema - The Joi validation schema.
 * @param {string} source - Where to look for data ('body', 'query', or 'params').
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false, // Include all errors, not just the first one
      allowUnknown: true, // Useful for filtering out unwanted fields
      stripUnknown: true, // Automatically removes fields not in schema
    });

    if (error) {
      // Format the error messages into a readable object
      const errorMessage = error.details
        .map((detail) => detail.message.replace(/['"]/g, ''))
        .join(', ');

      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        details: errorMessage,
      });
    }

    // Replace the request data with the validated/sanitized value
    req[source] = value;
    next();
  };
};

module.exports = validate;