import { ApiError } from "../../utils/ApiError.js"
import { ApiResponse } from "../../utils/ApiResponse.js"
import { MSG_ERROR, MSG_SUCCESS } from "../../constants.js"
import { hashValue, options, verifyToken } from "../../utils/auth.js";
import {
    registerUserService,
    refreshTokensService,
    loginUserService,
    logoutUserService,
    verifyUserService,
    resendOtpService
} from "../../services/authService.js"
import validator from "validator"

/*
    Description: generate fresh accessToken using existing refreshToken
*/
const refreshTokens = async (req, res) => {
    const token = req.cookies?.refreshToken;
    const result = await refreshTokensService(token);
    const returnData = { user: result?.user, accessToken: result?.accessToken }

    return new ApiResponse(`${MSG_SUCCESS.REFRESH_ACCESS_TOKEN}`, returnData, 200)
        .setCookies('refreshToken', result?.refreshToken, options)
        .send(req, res)
}

/*
    Description: register new user
*/
const registerUser = async (req, res) => {
    let servicePayload = {};

    if (req.body && Object.keys(req.body).length > 0) {
        let { name, username, email, password } = req.body;

        // --------------------------validation--------------------------------
        name = validateInput('Name', name, true, false, true, false)
        username = validateInput('Username', username, true, true)
        email = validateInput('Email', email, true, true, true, true)
        password = await hashValue(validateInput('Password', password, true, false, false))
        // --------------------------------------------------------------------

        servicePayload = { name, username, email, password };
        const result = await registerUserService(servicePayload);
        const returnData = { user: result?.user, isEmailSent: result?.isEmailSent }

        return new ApiResponse(`${MSG_SUCCESS.USER_REGISTERED}`, returnData, 200)
            .send(req, res)
    }

    throw new ApiError(`${MSG_ERROR.MISSING_FIELDS}`, 400)
}

/*
    Description: login user
*/
const loginUser = async (req, res) => {
    let servicePayload = {}

    if (req.body && Object.keys(req.body).length > 0) {
        let { email, password } = req.body

        // --------------------------validation--------------------------------        
        email = validateInput('Email', email, true, true)
        password = validateInput('Password', password, true, false)
        // ---------------------------------------------------------------------

        servicePayload = { email, password }
        const result = await loginUserService(servicePayload)

        const returnData = { user: result?.user, accessToken: result?.accessToken, isEmailSent: result?.isEmailSent }

        return new ApiResponse(`${MSG_SUCCESS.LOGGED_IN}`, returnData, 200)
            .setCookies('refreshToken', result?.refreshToken, options)
            .send(req, res)
    }

    throw new ApiError(`${MSG_ERROR.MISSING_FIELDS}`, 400)
}

/*
    Description: logout user
*/
const logoutUser = async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;
    const decodedToken = verifyToken(refreshToken, process.env.REFRESH_TOKEN_SECRET)
    const servicePayload = { refreshToken, user_id: decodedToken?.id }

    const result = await logoutUserService(servicePayload);

    return new ApiResponse(`${MSG_SUCCESS.LOGGED_OUT}`, result, 200)
        .clearCookies('refreshToken')
        .send(req, res)
}

/*
    Description: verify user
*/
const verifyUser = async (req, res) => {
    let servicePayload = {}
    if (req.body && Object.keys(req.body).length > 0) {
        let { otp, email } = req.body

        servicePayload = { otp, email }
        const result = await verifyUserService(servicePayload)

        const returnData = { user: result?.user, accessToken: result?.accessToken }

        return new ApiResponse(`${MSG_SUCCESS.USER_VERIFIED}`, returnData, 200)
            .setCookies('refreshToken', result?.refreshToken, options)
            .send(req, res)
    }

    throw new ApiError(`${MSG_ERROR.MISSING_FIELDS}`, 400)
}

/*
    Description: resend otp
*/
const resendOtp = async (req, res) => {
    let servicePayload = {};
    if (req.body && Object.keys(req.body).length > 0) {
        let { email } = req.body

        servicePayload = { email }
        const result = await resendOtpService(servicePayload)

        const returnData = { user: result?.user, accessToken: result?.accessToken, isEmailSent: result?.isEmailSent }

        if (result?.isEmailSent) {
            return new ApiResponse(`${MSG_SUCCESS.OTP_SENT}`, returnData, 200)
                .setCookies('refreshToken', result?.refreshToken, options)
                .send(req, res)
        }

        return new ApiResponse(`${MSG_ERROR.FAILED_TO_SEND_OTP}`, returnData, 400)
            .setCookies('refreshToken', result?.refreshToken, options)
            .send(req, res)
    }

    throw new ApiError(`${MSG_ERROR.GENERAL}`, 400)
}

/*-----------------------------------
        HELPER FUNCTIONS
-------------------------------------*/
const validateInput = function (field, value, required = false, makeLowerCase = false, trim = false, email = false) {
    switch (field) {
        case 'Email':
            if (!validator.isEmail(value)) {
                throw new ApiError(`${MSG_ERROR.INVALID_EMAIL}`, 400)
            }
            value = validator.trim(value).toLowerCase()
            break;
        case 'Password':
            value = validator.ltrim(value)
            if (value.length < 6) {
                throw new ApiError(`${MSG_ERROR.PASSWORD_LENGTH}`, 400)
            }
            break;
        default:
            if (makeLowerCase) {
                value = value.toLowerCase()
            }
            if (trim) {
                value = validator.trim(value)
            }
    }

    if (!value && required) {
        throw new ApiError(`${field} ${MSG_ERROR.FIELD_REQUIRED}`, 400)
    }

    return value;
}

export {
    registerUser,
    loginUser,
    logoutUser,
    verifyUser,
    refreshTokens,
    resendOtp
}