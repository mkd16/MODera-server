import { fileURLToPath } from "url"
import path from "path"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const APP_PATH = __dirname

export const MSG_ERROR = {
    DB_CONNECTION: 'Failed to connect to the database.',
    SERVER: 'Internal Server Error.',
    VIDEO_MIME: 'Only video files are allowed.',
    MISSING_FIELDS: 'Missing fields.',
    MISSING_FILE: 'File not found. Please try again!',
    FILE_SAVE: 'Failed to save file. Please try again!',
    FILE_SIZE: 'File size limit exceeded. Please try again!',
    INVALID_EMAIL: 'Invalid email.',
    TITLE_LENGTH: 'Title length should be in between 3-100 characters.',
    USER_ALREADY_EXISTS: 'User already exists.',
    PASSWORD_LENGTH: 'Minimum 6 letters password is required.',
    USER_DOES_NOT_EXISTS: 'User does not exists.',
    EXPIRED: 'Verification token expired.',
    MATCH: 'does not match.',
    REGISTER: 'Error occured while registering user. Please register again.',
    FIELD_REQUIRED: 'is required.',
    NOT_VERIFIED: `is not verified. Please verify before login.`,
    UNAUTHORIZED: 'Unauthorized.',
    GENERAL: 'An error occured. Please try again.',
    IMAGE_TYPE: 'Only JPEG, JPG, WEBP, PNG file types are allowed.',
    VIDEO_TYPE: 'Only mp4, webm file types are allowed',
    INVALID_USER: 'User does not exist.',
    CREDENTIALS: 'Incorrect email or password. Please try again.',
    EMAIL_FAILED: 'Something went wrong while sending email.',
    INVALID_OR_EXPIRED_TOKEN: 'Invalid or expired OTP.',
    FAILED_TO_SEND_OTP: 'Failed to send OTP. Please try again.',
    PENDING_UPLOAD: 'Upload is not yet completed.',
    NOT_FOUND: 'Video not found.'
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
    VIDEO_UPLOADED: 'Video uploaded successfully.',
    SUCCESS: 'Success!'
}

export const MAX_VIDEO_SIZE = 500 * 1024 * 1024
export const ALLOWED_VIDEO_MIME_TYPES = [ 'video/mp4', 'video/webm' ]
export const VIDEO_MIME_MAP = { 'video/mp4': 'mp4', 'video/webm': 'webm' };

export const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024
export const ALLOWED_THUMBNAIL_MIME_TYPES = [ 'image/jpeg', 'image/jpg', 'image/png', 'image/webp' ]
export const THUMBNAIL_MIME_MAP = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };