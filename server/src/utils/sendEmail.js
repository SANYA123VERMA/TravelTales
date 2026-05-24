import nodemailer from 'nodemailer';

/**
 * Send an email using Nodemailer
 * @param {Object} options - Email options
 * @param {string} options.email - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.message - Email body text
 * @param {string} options.html - Email body HTML (optional)
 */
export const sendEmail = async (options) => {
  const isSmtpConfigured = 
    process.env.EMAIL_HOST && 
    process.env.EMAIL_USER && 
    process.env.EMAIL_PASS;

  if (!isSmtpConfigured) {
    console.log('\n============================================================');
    console.log('⚠️  EMAIL NOT SENT: SMTP is not configured in server/.env.');
    console.log(`To: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Message:\n${options.message}`);
    console.log('============================================================\n');
    return { success: true, loggedToConsole: true };
  }

  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Define email message and handle redirection for development/testing
    let recipientEmail = options.email;
    let subjectPrefix = '';

    const redirectTarget = process.env.REDIRECT_ALL_EMAILS_TO;
    if (redirectTarget) {
      if (redirectTarget.toLowerCase() === 'true' || redirectTarget.toLowerCase() === 'email_user') {
        recipientEmail = process.env.EMAIL_USER;
      } else {
        recipientEmail = redirectTarget;
      }
      subjectPrefix = `[TEST REDIRECT to ${options.email}] `;
      console.log(`[EMAIL REDIRECT] Redirecting email from ${options.email} to ${recipientEmail}`);
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Travel Tales" <noreply@traveltales.com>',
      to: recipientEmail,
      subject: subjectPrefix + options.subject,
      text: options.message,
      html: options.html || options.message.replace(/\n/g, '<br>'),
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] Email sent successfully: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('[EMAIL ERROR] Failed to send email via SMTP:', error);
    
    // Fallback: log to console so development isn't blocked
    console.log('\n======================================= FALLBACK =======================================');
    console.log(`Failed to send email to ${options.email} due to error: ${error.message}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Message:\n${options.message}`);
    console.log('========================================================================================\n');
    
    return { success: true, loggedToConsole: true, error: error.message };
  }
};
