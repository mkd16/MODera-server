import { sendEmail } from "../utils/sendEmail.js";
import { createAuthToken } from "../db/authQuery.js";
import { verificationTemplate, resetPasswordTemplate } from "../utils/templates.js";
import crypto from "crypto";

export const sendEmailToUserService = async function (userId, email, type = 'verification') {
    console.log('start of send email service');
    let token = ''
    let template = ''
    let url_token = crypto.randomBytes(32).toString('hex')

    if (type == 'verification') {
        token = Math.floor(1000 + (Math.random() * 9999))
        template = verificationTemplate(token, url_token)
        console.log('start of send email template:::', template);
    } else {
        token = crypto.randomBytes(32).toString('hex')
        template = resetPasswordTemplate(token, url_token)
    }
    
    if (template && template?.html && template?.subject) {
        console.log('called send email:::', email, template?.subject, template.html);
        await sendEmail({
            to: email,
            subject: template.subject,
            html: template.html
        })
    }

    token = String(token)

    if (type != 'verification') {
        token = crypto.createHash('sha256').update(token).digest('hex')
    }

    const tokenExpiry = new Date(Date.now() + 10 * 60 * 1000) // current UTC + 10 minute
    await createAuthToken({
        user_id: userId,
        type,
        token,
        url_token,
        expiry: tokenExpiry
    })

    return url_token;
}