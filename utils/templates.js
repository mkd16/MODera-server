export const verificationTemplate = (token, url_token) => {
    const link = `${process.env.FRONTEND_URL}/verify/${url_token}`;
    return {
        subject: 'MODera | Email Verification',
        html: `
            <div style="font-family: sans-serif; text-align: center; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h2 style="color: #333;">Verify Your Email</h2>
                <p style="color: #666; font-size: 16px;">Please use the verification code below on the screen where you requested it:</p>
                
                <div style="font-size: 36px; font-weight: bold; color: #1a73e8; letter-spacing: 4px; margin: 20px 0; padding: 10px; background-color: #f1f3f4; border-radius: 4px;">
                    ${token}
                </div>
                
                <p style="color: #999; font-size: 14px;">This code is valid for 10 minutes.</p>
                
                <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                
                <p style="color: #666; font-size: 14px;">
                    If you closed your verification tab, you can return to our site here: <br>
                    <a href="${link}" style="color: #1a73e8; text-decoration: none; font-weight: bold;">Go to MODera</a>
                </p>
            </div>
        `
    }
}

export const resetPasswordTemplate = (token, url_token) => {
    const link = `${process.env.FRONTEND_URL}/users/updateUserPassword?token=${token}&id=${url_token}`;
    return {
        subject: 'MODera | Reset Password.',
        html: `<div style="font-family:sans-seriftext-align:center;">
                    <h2>Reset your MODera password.</h2>
                    <p>Click the link below to set a new password.</p>
                    <div style="font-size:16px;font-weight:bold;color:#1a73e8;">
                        <a href="${link}">Reset Password</a>
                    </div>
                    <p>Valid for 10 minutes.</p>
                </div>`
    }
}