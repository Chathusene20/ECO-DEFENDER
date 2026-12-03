
export function errorHandler(err, req, res, next) {
    console.error('Backend Error:', err);

    // If the response has already started,
    // let Express handle the remaining error.
    if (res.headersSent) {
        return next(err);
    }

    return res.status(err.statusCode || 500).json({
        success: false,
        message: err.statusCode
            ? err.message
            : 'Internal server error. Please try again later.'
    });
}
