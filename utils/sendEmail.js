import nodemailer from "nodemailer"

const sendEmail = async ({ to, subject, html }) => {
    try {
        console.log('inside send email');
        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 465,
            secure: true,
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASS,
            },
            connectionTimeout: 10000
        })
        console.log("transporter:::", transporter)
    
        const mailOptiions = {
            from: `"MODera" <no-reply@MODera.com>`,
            to,
            subject,
            html,
        }
        console.log('mail options:::', mailOptiions)
    
        await transporter.sendMail(mailOptiions);
        console.log("email sent successfully")
    } catch (error) {
        console.log('Mail Error:::', error)
    }
}

export { sendEmail }