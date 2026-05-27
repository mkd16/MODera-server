import { generateAccessAndRefreshToken, generateAccessToken, matchPassword, verifyToken } from "../utils/auth.js";
import { createUser, getUserByEmail, getUserById, verifyUser } from "../db/userQuery.js";
import { ApiError } from "../utils/ApiError.js";
import { MSG_ERROR, MSG_SUCCESS } from "../constants.js"
import { sendEmailToUserService } from "./emailServices.js";
import { checkTokenUsed, checkValidToken, updateAuthTokens } from "../db/authQuery.js";
import crypto from "crypto"

export const refreshTokensService = async (token) => {
    if (!token) {
        throw new ApiError(`${MSG_ERROR.UNAUTHORIZED}`, 401);
    }

    const decodedToken = verifyToken(token, process.env.REFRESH_TOKEN_SECRET)
    if (!decodedToken || !decodedToken.id) {
        throw new ApiError(`${MSG_ERROR.UNAUTHORIZED}`, 401);
    }

    let user = await getUserById(decodedToken.id);
    let checkToken = await checkTokenUsed(decodedToken.id, token)

    if (!user || !checkToken) {
        throw new ApiError(`${MSG_ERROR.UNAUTHORIZED}`, 401);
    }

    const accessToken = generateAccessToken(user)
    let returnData = { user, accessToken }

    return { ...returnData, refreshToken: token }
}

export const registerUserService = async (payload) => {
    let { name, username, email, password } = payload

    let userExists = await getUserByEmail(email)
    if (userExists) {
        throw new ApiError(`${MSG_ERROR.USER_ALREADY_EXISTS}`, 400)
    }

    const user = await createUser({ name, username, email, password })

    if (!user) {
        throw new ApiError(`${MSG_ERROR.SERVER}`)
    }
    const url_token = await sendEmailToUserService(user.id, email)
    // const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user)

    return { user, url_token }
}

export const loginUserService = async (payload) => {
    let { email, password } = payload;

    const existingUser = await getUserByEmail(email)

    if (!existingUser) {
        throw new ApiError(`${MSG_ERROR.USER_DOES_NOT_EXISTS}`, 400)
    }

    if (!await matchPassword(password, existingUser.password)) {
        throw new ApiError(`${MSG_ERROR.CREDENTIALS}`, 400)
    }

    delete existingUser?.password

    let accessToken = null, refreshToken = null, url_token = null
    if (existingUser.verified) {
        const result = await generateAccessAndRefreshToken(existingUser)
        accessToken = result?.accessToken
        refreshToken = result?.refreshToken
    } else {
        url_token = await sendEmailToUserService(existingUser.id, existingUser.email)
    }

    return { user: existingUser, accessToken, refreshToken, url_token }
}

export const logoutUserService = async (payload) => {
    if (payload?.user_id && payload?.refreshToken) {
        await updateAuthTokens(payload?.refreshToken, payload?.user_id)
    }
    return {}
}

export const verifyUserService = async (payload) => {
    let { otp, url_token, email } = payload;
    let accessToken = null, refreshToken = null

    // 1. Verify user and its verification
    const existingUser = await getUserByEmail(email)
    if (!existingUser) {
        throw new ApiError(`${MSG_ERROR.USER_DOES_NOT_EXISTS}`, 400)
    }

    if (existingUser.verified) {
        const result = await generateAccessAndRefreshToken(existingUser)
        accessToken = result?.accessToken
        refreshToken = result?.refreshToken
    }
    // 2. Verify OTP and url_token and expiry
    else {
        let token = String(otp)
        token = crypto.createHash('sha256').update(token).digest('hex')
        const result = await checkValidToken(existingUser.id, token, url_token)

        if (!result) {
            throw new ApiError(`${MSG_ERROR.INVALID_OR_EXPIRED_TOKEN}`, 400)
        }

        // 3. Update token status
        await updateAuthTokens(otp, existingUser.id, 'verification')

        if (new Date(result?.expiry) < new Date()) {
            throw new ApiError(`${MSG_ERROR.INVALID_OR_EXPIRED_TOKEN}`)
        }
    }

    // 4. Update user as verified
    await verifyUser(existingUser.id)
    delete (existingUser.password)

    // 5. Generate access and refresh token
    const result = await generateAccessAndRefreshToken(existingUser)
    accessToken = result?.accessToken
    refreshToken = result?.refreshToken

    return { user: existingUser, accessToken, refreshToken }
}

// -----------------------------------------------------------------------------------------------------
// NOTES

// .some()      : checks if atleast one of the elements passes the test
// .every()     : checks all the elements passes the test or not
// .find()      : finds the first element matching, otherwise return undefined
// .filter()    : creates a new array containing all the elements that passes the test
// .map()       : creates a new array applying a function to all the elements of the array
// .reducer()   : executes a reducer callback on each element, resulting in a single output value
// .forEach()   : iterates over each element, executing a callback, does not return any new value
// -----------------------------------------------------------------------------------------------------