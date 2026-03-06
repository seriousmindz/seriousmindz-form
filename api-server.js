// Simple Express server for handling form submissions with Resend
// To run this server: node api-server.js
// Install dependencies: npm install express cors resend

const express = require('express');
const cors = require('cors');
const { Resend } = require('resend');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Resend
const resend = new Resend('re_PSfK8Lbo_NtCTNaMpAEQv1jfWDD4xPsJs');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'API server is running' });
});

// Form submission endpoint
app.post('/api/submit-onboarding', async (req, res) => {
    try {
        const formData = req.body;
        
        // Generate HTML email content
        const emailHTML = generateEmailHTML(formData);
        
        // Send email via Resend
        const emailResult = await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: 'team@seriousmindz.ai', // Change this to your actual email
            subject: `New Client Onboarding: ${formData.clientName || 'N/A'}`,
            html: emailHTML
        });
        
        console.log('Email sent successfully:', emailResult);
        
        res.json({
            success: true,
            message: 'Form submitted successfully',
            emailId: emailResult.id
        });
        
    } catch (error) {
        console.error('Error submitting form:', error);
        res.status(500).json({
            success: false,
            message: 'Error submitting form',
            error: error.message
        });
    }
});

// Generate formatted HTML email from form data
function generateEmailHTML(data) {
    return `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background: linear-gradient(135deg, #00f0ff, #b000ff);
            color: #000;
            padding: 30px;
            text-align: center;
            border-radius: 10px;
            margin-bottom: 30px;
        }
        h1 {
            margin: 0;
            font-size: 24px;
        }
        .section {
            background: #f9f9f9;
            padding: 20px;
            margin-bottom: 20px;
            border-radius: 8px;
            border-left: 4px solid #00f0ff;
        }
        .section h2 {
            color: #00f0ff;
            margin-top: 0;
            font-size: 18px;
        }
        .field {
            margin-bottom: 15px;
        }
        .field-label {
            font-weight: bold;
            color: #555;
            display: inline-block;
            min-width: 200px;
        }
        .field-value {
            color: #333;
        }
        .footer {
            text-align: center;
            padding: 20px;
            color: #888;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Seriousmindz AI - Client Onboarding Submission</h1>
        <p>New client onboarding form received</p>
    </div>
    
    <div class="section">
        <h2>Project Information</h2>
        <div class="field">
            <span class="field-label">Project:</span>
            <span class="field-value">${data.project || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Client Name:</span>
            <span class="field-value">${data.clientName || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Start Date:</span>
            <span class="field-value">${data.startDate || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Project Manager:</span>
            <span class="field-value">${data.projectManager || 'N/A'}</span>
        </div>
    </div>
    
    <div class="section">
        <h2>Primary Contact</h2>
        <div class="field">
            <span class="field-label">Name:</span>
            <span class="field-value">${data.contactName || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Email:</span>
            <span class="field-value">${data.contactEmail || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Phone:</span>
            <span class="field-value">${data.contactPhone || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Role:</span>
            <span class="field-value">${data.contactRole || 'N/A'}</span>
        </div>
    </div>
    
    <div class="section">
        <h2>Domain & Registrar Access</h2>
        <div class="field">
            <span class="field-label">Registrar:</span>
            <span class="field-value">${data.registrar || 'N/A'} ${data.registrarOther ? `(${data.registrarOther})` : ''}</span>
        </div>
        <div class="field">
            <span class="field-label">Username/Email:</span>
            <span class="field-value">${data.registrarUsername || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">2FA Disabled:</span>
            <span class="field-value">${data.registrar2FADisabled ? 'Yes' : 'No'}</span>
        </div>
        <div class="field">
            <span class="field-label">Primary Domain:</span>
            <span class="field-value">${data.primaryDomain || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Domain Expires:</span>
            <span class="field-value">${data.domainExpires || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Auto-Renew:</span>
            <span class="field-value">${data.autoRenew || 'N/A'}</span>
        </div>
    </div>
    
    <div class="section">
        <h2>Email Setup</h2>
        <div class="field">
            <span class="field-label">Email Solution:</span>
            <span class="field-value">${data.emailSolution || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Details:</span>
            <span class="field-value">${data.emailDetails || 'N/A'}</span>
        </div>
    </div>
    
    <div class="section">
        <h2>Company Profile</h2>
        <div class="field">
            <span class="field-label">Legal Business Name:</span>
            <span class="field-value">${data.legalBusinessName || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Street Address:</span>
            <span class="field-value">${data.streetAddress || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">City, State, ZIP:</span>
            <span class="field-value">${data.cityStateZip || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Main Phone:</span>
            <span class="field-value">${data.mainPhone || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Main Email:</span>
            <span class="field-value">${data.mainEmail || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Brand Colors:</span>
            <span class="field-value">${data.brandColors || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Tagline:</span>
            <span class="field-value">${data.tagline || 'N/A'}</span>
        </div>
    </div>
    
    <div class="section">
        <h2>Website Requirements</h2>
        <div class="field">
            <span class="field-label">Primary Goal:</span>
            <span class="field-value">${data.primaryGoal || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Target Audience:</span>
            <span class="field-value">${data.targetAudience || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Key Services/Products:</span>
            <span class="field-value">${data.keyServices || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Service Area:</span>
            <span class="field-value">${data.serviceArea || 'N/A'}</span>
        </div>
    </div>
    
    <div class="section">
        <h2>Integrations</h2>
        <div class="field">
            <span class="field-label">Analytics:</span>
            <span class="field-value">${data.analyticsPropertyID || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Payment Solutions:</span>
            <span class="field-value">${[data.paymentStripe, data.paymentPayPal, data.paymentSquare, data.paymentOther].filter(Boolean).join(', ') || 'None'}</span>
        </div>
    </div>
    
    <div class="section">
        <h2>Legal & Compliance</h2>
        <div class="field">
            <span class="field-label">Privacy Policy:</span>
            <span class="field-value">${data.privacyPolicy || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Terms of Service:</span>
            <span class="field-value">${data.termsOfService || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Compliance:</span>
            <span class="field-value">${[data.complianceHIPAA, data.complianceGDPR, data.complianceCCPA, data.compliancePCI, data.complianceADA].filter(Boolean).join(', ') || 'None'}</span>
        </div>
    </div>
    
    <div class="section">
        <h2>Project Approvals</h2>
        <div class="field">
            <span class="field-label">Approval Contact Email:</span>
            <span class="field-value">${data.approvalContactEmail || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Client Signature:</span>
            <span class="field-value">${data.clientSignature || 'N/A'}</span>
        </div>
        <div class="field">
            <span class="field-label">Signature Date:</span>
            <span class="field-value">${data.signatureDate || 'N/A'}</span>
        </div>
    </div>
    
    <div class="footer">
        <p>Submitted at: ${data.submittedAt || new Date().toISOString()}</p>
        <p>This email was generated automatically from the Seriousmindz AI Client Onboarding Form</p>
    </div>
</body>
</html>
    `;
}

// Start server
app.listen(PORT, () => {
    console.log(`API server running on http://localhost:${PORT}`);
    console.log(`Form available at: http://localhost:${PORT}`);
});
