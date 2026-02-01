const nodemailer = require('nodemailer');
const { validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');

// Configure email transporter
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Verify email configuration
transporter.verify((error) => {
    if (error) {
        console.error('Email configuration error:', error);
    } else {
        console.log('Email server is ready to send messages');
    }
});

// @desc    Send contact message
// @route   POST /api/contact
// @access  Public
exports.sendContactMessage = async (req, res, next) => {
    try {
        // Validate request
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                status: 'error',
                errors: errors.array()
            });
        }

        const { name, email, message } = req.body;

        // Email content for admin
        const adminMailOptions = {
            from: process.env.EMAIL_FROM,
            to: process.env.EMAIL_USER,
            subject: `New Contact Message from ${name} - Portfolio Website`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2563eb;">New Contact Form Submission</h2>
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Name:</strong> ${name}</p>
                        <p><strong>Email:</strong> ${email}</p>
                        <p><strong>Message:</strong></p>
                        <p style="background-color: white; padding: 15px; border-radius: 4px; border-left: 4px solid #2563eb;">
                            ${message}
                        </p>
                    </div>
                    <p style="color: #6b7280; font-size: 14px;">
                        This message was sent from the portfolio contact form.
                    </p>
                </div>
            `
        };

        // Email content for user (auto-reply)
        const userMailOptions = {
            from: process.env.EMAIL_FROM,
            to: email,
            subject: 'Thank you for contacting Chestha Kulshrestha',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2563eb;">Thank You for Your Message</h2>
                    <p>Dear ${name},</p>
                    <p>Thank you for reaching out through my portfolio website. I have received your message and will get back to you as soon as possible.</p>
                    
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Your Message:</strong></p>
                        <p style="background-color: white; padding: 15px; border-radius: 4px;">
                            ${message}
                        </p>
                    </div>
                    
                    <p>Best regards,<br>
                    <strong>Chestha Kulshrestha</strong><br>
                    Computer Science & AI Undergraduate<br>
                    Media & Outreach Coordinator, IIC JKLU<br>
                    Chair, Media Club</p>
                    
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                    
                    <p style="color: #6b7280; font-size: 12px;">
                        This is an automated response. Please do not reply to this email.
                    </p>
                </div>
            `
        };

        // Send both emails
        await transporter.sendMail(adminMailOptions);
        await transporter.sendMail(userMailOptions);

        // Log the submission (in production, save to database)
        console.log(`New contact submission from ${name} (${email})`);

        res.status(200).json({
            status: 'success',
            message: 'Message sent successfully! You will receive a confirmation email shortly.'
        });

    } catch (error) {
        console.error('Contact form error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to send message. Please try again later.'
        });
    }
};

// @desc    Get resume download
// @route   GET /api/contact/resume
// @access  Public
exports.downloadResume = async (req, res, next) => {
    try {
        const resumePath = path.join(__dirname, '../uploads/Chestha_Kulshrestha_Resume.pdf');
        
        // Check if file exists
        if (!fs.existsSync(resumePath)) {
            return res.status(404).json({
                status: 'error',
                message: 'Resume not found'
            });
        }

        // Log download attempt
        console.log(`Resume download requested from IP: ${req.ip}`);

        // Set headers for download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="Chestha_Kulshrestha_Resume.pdf"');
        
        // Stream the file
        const fileStream = fs.createReadStream(resumePath);
        fileStream.pipe(res);

        // Track download in production (would save to database)
        // await incrementDownloadCount();

    } catch (error) {
        console.error('Resume download error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to download resume'
        });
    }
};

// @desc    Get site statistics
// @route   GET /api/contact/stats
// @access  Public
exports.getSiteStats = async (req, res, next) => {
    try {
        // In production, this would fetch from database
        const stats = {
            totalVisits: 1254,
            contactSubmissions: 47,
            resumeDownloads: 89,
            lastSubmission: '2024-03-15T10:30:00Z'
        };

        res.status(200).json({
            status: 'success',
            data: stats
        });

    } catch (error) {
        console.error('Stats fetch error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch statistics'
        });
    }
};