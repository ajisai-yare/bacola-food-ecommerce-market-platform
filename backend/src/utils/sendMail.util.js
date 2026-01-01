const nodemailer = require('nodemailer');

const sendMail = async ({ to, subject, html }) => {
    const transporter = nodemailer.createTransport({
        service: 'gmail', // Hoặc smtp.mailtrap.io, outlook, ...
        auth: {
            user: process.env.EMAIL_USER, // Email của bạn
            pass: process.env.EMAIL_PASS, // Mật khẩu ứng dụng (app password)
        },
    });

    const mailOptions = {
        from: `"Bacola" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
    };

    await transporter.sendMail(mailOptions);
};

module.exports = sendMail;
