export const verificationTemplate = (token, url_token) => {
    const link = `${process.env.FRONTEND_URL}/verify/${url_token}`;
    return {
        subject: 'MODera | Verification Code.',
        html: `<div style="font-family:sans-seriftext-align:center;">
                    <h2><a href="${link}">Verify Your Email<a></h2>
                    <p>Your verification code is:</p>
                    <div style="font-size:32px;font-weight:bold;color:#1a73e8;">${token}</div>
                    <p>Valid for 10 minutes.</p>
                </div>`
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