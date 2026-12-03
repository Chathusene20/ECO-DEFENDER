export function requireAuth(req, res, next) {

    // Check whether a player is logged in
    if (!req.session || !req.session.userId) {

        return res.status(401).json({
            success: false,
            message: 'Authentication required. Please log in.'
        });

    }

    // Allow the request to continue
    next();
}