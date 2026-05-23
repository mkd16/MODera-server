import { generateAccessAndRefreshToken, generateAccessToken, matchPassword, verifyToken } from "../utils/auth.js";
import { createUser, getUserByEmail, getUserById } from "../db/userQuery.js";
import { ApiError } from "../utils/ApiError.js";
import { MSG_ERROR, MSG_SUCCESS } from "../constants.js"
import { sendEmailToUserService } from "./emailServices.js";
import { checkTokenUsed, updateAuthTokens } from "../db/authQuery.js";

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
    console.log('send email service called:::', user.id, ':::::', email)
    const url_token = await sendEmailToUserService(user.id, email)
    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user)

    return { user, accessToken, refreshToken, url_token }
}

export const loginUserService = async (payload) => {
    let { email, password } = payload;

    const existingUser = await getUserByEmail(email)

    if (!existingUser) {
        throw new ApiError(`${MSG_ERROR.DOES_NOT_EXISTS}`, 400)
    }

    if (!await matchPassword(password, existingUser.password)) {
        throw new ApiError(`${MSG_ERROR.CREDENTIALS}`, 400)
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(existingUser)
    
    return { user: existingUser, accessToken, refreshToken }
}

export const logoutUserService = async (payload) => {
    if (payload?.user_id && payload?.refreshToken) {
        await updateAuthTokens(payload?.refreshToken, payload?.user_id)
    }
    return {}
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