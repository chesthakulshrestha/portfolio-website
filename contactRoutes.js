const express = require('express');
const { body } = require('express-validator');
const {
    sendContactMessage,
    downloadResume,
    getSiteStats
} = require('../controllers/contactController');

const router = express.Router();

// Validation middleware
const contactValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters')
        .matches(/^[a-zA-Z\s]*$/)
        .withMessage('Name can only contain letters and spaces'),
    
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),
    
    body('message')
        .trim()
        .notEmpty()
        .withMessage('Message is required')
        .isLength({ min: 10, max: 1000 })
        .withMessage('Message must be between 10 and 1000 characters')
        .escape()
];

// Routes
router.post('/', contactValidation, sendContactMessage);
router.get('/resume', downloadResume);
router.get('/stats', getSiteStats);

module.exports = router;