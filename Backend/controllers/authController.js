
import User from '../models/user.js';
import bcrypt from 'bcryptjs';

import {
    isValidUsername,
    isValidEmail,
    isValidPassword,
    isValidIdentifier
} from '../utils/validators.js';

// USER REGISTRATION

export async function registerUser(req, res) {
    try {
        const { username, email, password } = req.body;

        // Check required fields
        if (
            !isValidUsername(username) ||
            !isValidEmail(email) ||
            !isValidPassword(password)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid username, email and password. Username must contain at least 3 characters and password at least 8 characters.'
            });
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Check whether username or email already exists
        const existingUser = await User.findOne({
            $or: [
                { username: cleanUsername },
                { email: cleanEmail }
            ]
        });

        if (existingUser) {
            if (existingUser.username === cleanUsername) {
                return res.status(409).json({
                    success: false,
                    message: 'This username is already taken. Please choose another.'
                });
            }

            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists.'
            });
        }

        // Create new player account
        const newUser = new User({
            username: cleanUsername,
            email: cleanEmail,
            password
        });

        await newUser.save();

        return res.status(201).json({
            success: true,
            message: 'Your account has been created successfully!',
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                completedLevels: newUser.completedLevels,
                unlockedLevels: newUser.unlockedLevels,
                totalScore: newUser.totalScore
            }
        });

    } catch (error) {
        console.error('Registration error:', error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'This username or email is already registered.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Something went wrong during registration. Please try again.'
        });
    }
}

// USER LOGIN

export async function loginUser(req, res) {
    try {
        const { identifier, password } = req.body;

        // Validate login information
        if (
            !isValidIdentifier(identifier) ||
            !isValidPassword(password)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid username/email and password.'
            });
        }

        const cleanIdentifier = identifier.trim();

        // Find account using username or email
        const user = await User.findOne({
            $or: [
                { username: cleanIdentifier },
                { email: cleanIdentifier.toLowerCase() }
            ]
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username/email or password.'
            });
        }

        // Compare entered password with stored hashed password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username/email or password.'
            });
        }

        // Create a new session after successful login
        req.session.regenerate((error) => {
            if (error) {
                console.error('Session error:', error);

                return res.status(500).json({
                    success: false,
                    message: 'Unable to create login session.'
                });
            }

            req.session.userId = user._id.toString();

            // Save session before responding
            req.session.save((saveError) => {
                if (saveError) {
                    console.error('Session save error:', saveError);

                    return res.status(500).json({
                        success: false,
                        message: 'Unable to save login session.'
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: 'Login successful!',
                    user: {
                        id: user._id,
                        username: user.username,
                        email: user.email,
                        completedLevels: user.completedLevels,
                        unlockedLevels: user.unlockedLevels,
                        totalScore: user.totalScore
                    }
                });
            });
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Something went wrong during login.'
        });
    }
}

// GET CURRENT LOGGED-IN PLAYER

export async function getCurrentUser(req, res) {
    try {
        const user = await User.findById(
            req.session.userId
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Player account not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Player information retrieved successfully!',
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                completedLevels: user.completedLevels,
                unlockedLevels: user.unlockedLevels,
                totalScore: user.totalScore
            }
        });

    } catch (error) {
        console.error('Current player error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve player information.'
        });
    }
}

// USER LOGOUT

export function logoutUser(req, res) {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to log out. Please try again.'
            });
        }

        res.clearCookie('connect.sid');

        return res.status(200).json({
            success: true,
            message: 'Logout successful!'
        });
    });
}
