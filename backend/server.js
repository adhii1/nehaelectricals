const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ================================
// Middleware
// ================================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));


// ================================
// Health Check
// ================================

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Neha Electricals backend is running successfully.'
  });
});


// ================================
// Contact Form API
// ================================

app.post('/api/contact', async (req, res) => {
  const {
    name,
    phone,
    email,
    company,
    message
  } = req.body;

  // ----------------------------
  // Basic validation
  // ----------------------------

  if (!name || !phone || !email || !message) {
    return res.status(400).json({
      success: false,
      error: 'Please fill in all required fields.'
    });
  }

  const receiverEmail =
    process.env.RECEIVER_EMAIL || 'nehaelectricals999@gmail.com';


  // ----------------------------
  // Log contact form submission
  // ----------------------------

  console.log('\n--- NEW CONTACT FORM SUBMISSION ---');

  console.log(`Name: ${name}`);
  console.log(`Phone: ${phone}`);
  console.log(`Email: ${email}`);
  console.log(`Company: ${company || 'N/A'}`);
  console.log(`Message: ${message}`);

  console.log('-----------------------------------\n');


  // ----------------------------
  // Check SMTP configuration
  // ----------------------------

  const useSmtp =
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS;


  // ----------------------------
  // Send Email
  // ----------------------------

  if (useSmtp) {
    try {

      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,

        port:
          parseInt(process.env.SMTP_PORT) || 587,

        secure:
          process.env.SMTP_PORT === '465',

        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });


      const mailOptions = {

        from:
          `"${name} (Neha Electricals Lead)" <${process.env.SMTP_USER}>`,

        to: receiverEmail,

        replyTo: email,

        subject:
          `New Lead: Project Inquiry from ${name}`,

        text:
          `You have received a new contact inquiry.\n\n` +

          `Name: ${name}\n` +
          `Phone: ${phone}\n` +
          `Email: ${email}\n` +
          `Company: ${company || 'N/A'}\n\n` +

          `Message:\n${message}`,

        html: `
          <div
            style="
              font-family: Arial, sans-serif;
              max-width: 600px;
              margin: auto;
              padding: 20px;
              border: 1px solid #D8E5F3;
              border-radius: 8px;
              background-color: #FAFBFD;
            "
          >

            <h2
              style="
                color: #162032;
                border-bottom: 2px solid #1565FF;
                padding-bottom: 10px;
                margin-top: 0;
              "
            >
              New Inquiry: Neha Electricals
            </h2>


            <table
              style="
                width: 100%;
                border-collapse: collapse;
                margin: 20px 0;
              "
            >

              <tr>
                <td
                  style="
                    padding: 8px 0;
                    font-weight: bold;
                    color: #162032;
                    width: 30%;
                  "
                >
                  Name:
                </td>

                <td
                  style="
                    padding: 8px 0;
                    color: #6D7A8C;
                  "
                >
                  ${name}
                </td>
              </tr>


              <tr>
                <td
                  style="
                    padding: 8px 0;
                    font-weight: bold;
                    color: #162032;
                  "
                >
                  Phone:
                </td>

                <td
                  style="
                    padding: 8px 0;
                    color: #6D7A8C;
                  "
                >
                  <a
                    href="tel:${phone}"
                    style="
                      color: #1565FF;
                      text-decoration: none;
                    "
                  >
                    ${phone}
                  </a>
                </td>
              </tr>


              <tr>
                <td
                  style="
                    padding: 8px 0;
                    font-weight: bold;
                    color: #162032;
                  "
                >
                  Email:
                </td>

                <td
                  style="
                    padding: 8px 0;
                    color: #6D7A8C;
                  "
                >
                  <a
                    href="mailto:${email}"
                    style="
                      color: #1565FF;
                      text-decoration: none;
                    "
                  >
                    ${email}
                  </a>
                </td>
              </tr>


              <tr>
                <td
                  style="
                    padding: 8px 0;
                    font-weight: bold;
                    color: #162032;
                  "
                >
                  Company:
                </td>

                <td
                  style="
                    padding: 8px 0;
                    color: #6D7A8C;
                  "
                >
                  ${company || 'N/A'}
                </td>
              </tr>

            </table>


            <div
              style="
                background-color: #F4F8FC;
                padding: 15px;
                border-left: 4px solid #1565FF;
                border-radius: 4px;
              "
            >

              <h4
                style="
                  margin: 0 0 10px 0;
                  color: #162032;
                "
              >
                Message:
              </h4>

              <p
                style="
                  margin: 0;
                  color: #6D7A8C;
                  line-height: 1.5;
                  white-space: pre-wrap;
                "
              >
                ${message}
              </p>

            </div>


            <p
              style="
                font-size: 12px;
                color: #6D7A8C;
                text-align: center;
                margin-top: 30px;
                border-top: 1px solid #D8E5F3;
                padding-top: 15px;
              "
            >
              Submitted from Neha Electricals Premium Portal.
            </p>

          </div>
        `
      };


      await transporter.sendMail(mailOptions);


      console.log('Contact email sent successfully.');


      return res.status(200).json({
        success: true,
        message: 'Message sent successfully.'
      });

    } catch (error) {

      console.error('Nodemailer Error:', error);


      return res.status(500).json({
        success: false,
        error: 'Failed to send email. Standard logging fallback triggered.'
      });
    }
  }


  // ----------------------------
  // SMTP not configured
  // ----------------------------

  console.warn(
    '[Warning] SMTP credentials are not set in the .env file.'
  );

  console.warn(
    'The contact details have been printed above, but no email was dispatched.'
  );


  return res.status(200).json({

    success: true,

    message:
      'Form submitted successfully (Standard Console Fallback active. SMTP config is blank in .env)'
  });
});


// ================================
// 404 API Handler
// ================================

app.use('/api', (req, res) => {

  res.status(404).json({
    success: false,
    error: 'API endpoint not found.'
  });

});


// ================================
// Start Server
// ================================

app.listen(PORT, '0.0.0.0', () => {

  console.log('\n==================================================');

  console.log(
    'Neha Electricals Backend Server Running'
  );

  console.log(
    `Port: ${PORT}`
  );

  console.log(
    'Mode: API Server'
  );

  console.log(
    `Health Check: http://localhost:${PORT}/api/health`
  );

  console.log(
    `Contact API: http://localhost:${PORT}/api/contact`
  );

  console.log('==================================================\n');

});