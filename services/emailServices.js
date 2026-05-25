import { sendEmail } from "../utils/sendEmail.js";
import { createAuthToken } from "../db/authQuery.js";
import { verificationTemplate, resetPasswordTemplate } from "../utils/templates.js";
import crypto from "crypto";

export const sendEmailToUserService = async function (userId, email, type = 'verification') {
    let token = ''
    let template = ''
    let url_token = crypto.randomBytes(32).toString('hex')

    if (type == 'verification') {
        token = crypto.randomInt(100000, 999999).toString()
        template = verificationTemplate(token, url_token)
    } else {
        token = crypto.randomBytes(32).toString('hex')
        template = resetPasswordTemplate(token, url_token)
    }

    token = String(token)
    token = crypto.createHash('sha256').update(token).digest('hex')

    const tokenExpiry = new Date(Date.now() + 10 * 60 * 1000) // current UTC + 10 minute
    await createAuthToken({
        user_id: userId,
        type,
        token,
        url_token,
        expiry: tokenExpiry
    })

    if (template && template?.html && template?.subject) {
        await sendEmail({
            to: email,
            subject: template.subject,
            html: template.html
        })
    }

    return url_token;
}