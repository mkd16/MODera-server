import { Resend } from "resend";
import { ApiError } from "../utils/ApiError.js";
import { MSG_ERROR } from "../constants.js";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEmail = async ({ to, subject, html }) => {
    try {
        const response = await resend.emails.send({
            from: process.env.MAIL_FROM,
            to,
            subject,
            html,
        })
        return response
    } catch (e) {
        console.log('Error occured while sending email:::', e)
        throw new ApiError(MSG_ERROR.EMAIL_FAILED, 500)
    }
}