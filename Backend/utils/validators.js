
// USER INPUT VALIDATION FUNCTIONS


// Validate username
export function isValidUsername(username) {
    return (
        typeof username === 'string' &&
        username.trim().length >= 3
    );
}

// Validate email
export function isValidEmail(email) {
    return (
        typeof email === 'string' &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    );
}

// Validate password
export function isValidPassword(password) {
    return (
        typeof password === 'string' &&
        password.length >= 8
    );
}

// Validate login identifier
export function isValidIdentifier(identifier) {
    return (
        typeof identifier === 'string' &&
        identifier.trim().length > 0
    );
}