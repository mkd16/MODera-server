import { fileURLToPath } from "url"
import path from "path"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const APP_PATH = __dirname

export const MSG_ERROR = {
    DB_CONNECTION: 'Failed to connect to the database.',
    SERVER: 'Internal Server Error.',
    MIME_ERROR: 'Only video files are allowed.',
    MISSING_FIELDS: 'Missing fields.',
    INVALID_EMAIL: 'Invalid email.',
    USER_ALREADY_EXISTS: 'User already exists.',
    PASSWORD_LENGTH: 'Minimum 6 letters password is required.',
    EMAIL_FAILED: 'Failed to send verificaton email.',
    USER_DOES_NOT_EXISTS: 'User does not exists.',
    EXPIRED: 'Verification token expired.',
    MATCH: 'does not match.',
    REGISTER: 'Error occured while registering user. Please register again.',
    FIELD_REQUIRED: 'is required.',
    NOT_VERIFIED: `is not verified. Please verify before login.`,
    UNAUTHORIZED: 'Unauthorized.',
    GENERAL: 'An error occured. Please try again.',
    IMAGE_TYPE: 'Only JPEG, JPG, WEBP, PNG file types are allowed.',
    INVALID_USER: 'User does not exist.',
    CREDENTIALS: 'Incorrect email or password. Please try again.',
    EMAIL_FAILED: 'Something went wrong while sending email.',
    INVALID_OR_EXPIRED_TOKEN: 'Invalid or expired OTP.',
    FAILED_TO_SEND_OTP: 'Failed to send OTP. Please try again.',
}

export const MSG_SUCCESS = {
    CREATED: 'created successfully.',
    VERIFIED: 'verified successfully.',
    LOGGED_IN: 'User logged in successfully.',
    USER_REGISTERED: 'User registered successfully.',
    LOGGED_OUT: 'User logged out successfully.',
    VERIFICATION_EMAIL: 'A 4-digit verification code has been sent to your new email address. Please enter the code to confirm your change.',
    RESET_PASSWORD_EMAIL: 'A reset password link in sent to you email. Please set up a new password.',
    USER_UPDATED: 'User updated successfully.',
    USER_PASSWORD_UPDATED: 'User password updated successfully.',
    REFRESH_ACCESS_TOKEN: 'Access granted successfully.',
    USER_VERIFIED: 'User verified successfully.',
    OTP_SENT: 'OTP sent successfully.',
}