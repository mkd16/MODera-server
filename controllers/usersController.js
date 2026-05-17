// /* 
// REGISTER USER FLOW
//     - check req.body
//     - check for required fields and validate the fields
//     - check for existing username and email
//     - make an entry in DB 
//     - send code for email verification 
//     - maintain the token and expiry
//     - send the response wihtout password
//     - then manage the rest verification and login in different controller/api endpoint......
//  */

// import { MSG_ERROR, MSG_SUCCESS } from "../constants.js"
// import { ApiError } from "../utils/ApiError.js"
// import validator from "validator"
// import { ApiResponse } from "../utils/ApiResponse.js"
// import { prisma } from "../db/database.js"
// import { generateAccessToken, generateRefreshToken } from "../utils/auth.js"

// const env = process.env;

// const validateInput = function (field, value, required = false, makeLowerCase = false, trim = false, email = false) {
//     if (!email) {
//         // value = validator.escape(value)
//         if (makeLowerCase) {
//             value = value.toLowerCase()
//         }
//         if (trim) {
//             value = validator.trim(value)
//         }
//     } else {
//         if (!validator.isEmail(value)) {
//             throw new ApiError(`${MSG_ERROR.INVALID_EMAIL}`, 400)
//         }
//         value = validator.trim(value).toLowerCase()
//     }
//     if (!value && required) {
//         throw new ApiError(`${field} ${MSG_ERROR.FIELD_REQUIRED}`, 400)
//     }
//     return value
// }

// const matchToken = async (userId, token, type) => {
//     if (!userId || !token || !type) {
//         throw new ApiError(`${MSG_ERROR.MISSING_FIELDS}`, 400)
//     }
//     const fetchToken = await prisma.authToken.findFirst({
//         where: {
//             user_id: userId,
//             used: false,
//             type
//         }
//     })
//     const user = await prisma.user.findUnique({
//         where: {
//             id: userId
//         }
//     })
//     if (!fetchToken) {
//         if (type == 'verification') {
//             if (user) {
//                 let updateResult = await prisma.user.update({
//                     where: {
//                         id: userId
//                     },
//                     data: {
//                         deleted: true
//                     }
//                 })
//                 if (!updateResult) {
//                     throw new ApiError(`${MSG_ERROR.SERVER}`)
//                 }
//             }
//             throw new ApiError(`${MSG_ERROR.REGISTER}`)
//         } else {
//             throw new ApiError(`Token ${MSG_ERROR.MATCH}`, 400)
//         }
//     } else {
//         if (Date.now() < new Date(fetchToken.expiry).getTime() && String(token) == String(fetchToken.token)) {
//             let updateResult = await prisma.authToken.update({
//                 where: {
//                     id: fetchToken.id,
//                 },
//                 data: {
//                     used: true
//                 }
//             })
//             if (!updateResult) {
//                 throw new ApiError(`${MSG_ERROR.SERVER}`)
//             }
//             return true
//         } else {
//             if (Date.now() > new Date(fetchToken.expiry).getTime()) {
//                 throw new ApiError(`${MSG_ERROR.EXPIRED}`)
//             } else {
//                 throw new ApiError(`Code ${MSG_ERROR.MATCH}`, 400)
//             }
//         }
//     }
// }

// const checkLogin = async (req, res) => {
//     let returnData = { 'success': true, data: {} }
//     if (req && req.body && Object.keys(req.body).length > 0) {
//         const { token } = req.body
//         if (await prisma.authToken.findFirst({ where: { token, used: false } })) {
//             try {
//                 const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
//                 const refreshToken = req.cookies?.refreshToken;
//                 if (decodedToken) {
//                     const tokenFound = await prisma.authToken.findFirst({
//                         where: {
//                             token: refreshToken,
//                             used: false
//                         }
//                     })
//                     if (tokenFound) {
//                         const user = await prisma.user.findFirst({
//                             where: {
//                                 id: decodedToken.id,
//                                 deleted: false
//                             }
//                         })
//                         returnData.data = user.toObject()
//                         new ApiResponse('', returnData, 200)
//                             .send(req, res)
//                     } else {
//                         returnData.success = false
//                         new ApiResponse(`${MSG_SUCCESS.LOGGED_OUT}`, returnData, 401)
//                             .send(req, res)
//                     }
//                 }
//             } catch (error) {
//                 if (error.name == "TokenExpiredError") {
//                     try {
//                         const refreshToken = req.cookies?.refreshToken
//                         const decodedToken = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET)
//                         if (decodedToken) {
//                             const user = await prisma.user.findUnique({
//                                 where: {
//                                     id: decodedToken.id
//                                 }
//                             })
//                             // const user = await User.findById(decodedToken.id)
//                             const newAccessToken = await user.generateAccessToken()
//                             returnData.data = { ...user.toObject(), accessToken: newAccessToken }
//                             new ApiResponse('', returnData, 200)
//                                 .send(req, res)
//                         }
//                     } catch (error) {
//                         returnData.success = false
//                         new ApiResponse(`${MSG_SUCCESS.LOGGED_OUT}`, returnData, 401)
//                             .send(req, res)
//                     }
//                 }
//             }
//         }
//     }
//     returnData.success = false
//     new ApiResponse(`${MSG_SUCCESS.LOGGED_OUT}`, returnData, 401)
//         .send(req, res)
// }

// const updateUserProfile = async (req, res) => {
//     let returnData = { 'success': true, data: {} }
//     const field = req.body?.field
//     let value = req.body?.value
//     if (!field || value == undefined) {
//         throw new ApiError(`Field ${MSG_ERROR.FIELD_REQUIRED}`, 400)
//     }
//     if (field == 'email') {
//         value = validateInput('Email', value, true, true, true, true)
//         data = {
//             action: 'email update'
//         }
//         returnData.data = data
//         if (sendEmailToUser(req.body.verifiedUser.id, value)) {
//             await prisma.user.update({
//                 where: {
//                     id: req.body.verifiedUser.id
//                 },
//                 data: {
//                     verified: false
//                 }
//             })
//             new ApiResponse(`${MSG_SUCCESS.VERIFICATION_EMAIL}`, returnData, 200)
//                 .send(req, res)
//         }
//     } else {
//         value = validateInput(field, value, true, true, true, false)
//     }
//     const updatedUser = await prisma.user.update({
//         where: {
//             id: req.body.verifiedUser.id
//         },
//         data: {
//             [field]: value
//         }
//     })

//     if (!updatedUser) {
//         throw new ApiError(`${MSG_ERROR.SERVER}`, 500)
//     }
//     returnData.data = updatedUser
//     new ApiResponse(`${MSG_SUCCESS.USER_UPDATED}`, returnData, 200)
//         .send(req, res);
// }

// export {
//     checkLogin,
//     updateUserProfile,
// }

// /* 
// NOTES
//     - ?. (optional chaining operator) => skips undefined or null fields or variables ==> do not gives error
//     - .some => checks if any item matches the condition and breaks. (.every, .filter, .reduce, .map, .find, .includes)
//     - { $or: [ { username: 'mohit' }, { email: 'mohit@example.com' } ] }
//     -   | Code               | When to Use                                    |
//         | ------------------ | ---------------------------------------------- |
//         | `400 Bad Request`  | Missing or malformed fields                    |
//         | `401 Unauthorized` | Login required                                 |
//         | `403 Forbidden`    | Valid token but not enough rights              |
//         | `404 Not Found`    | Resource doesn’t exist                         |
//         | `409 Conflict`     | **Duplicate data** — e.g., existing user/email |

//     - req.file contains these fileds
//         {
//             fieldname: 'profile_image',
//             originalname: 'images (1).jpg',
//             encoding: '7bit',
//             mimetype: 'image/jpeg',
//             destination: 'D:/1.WebDev2025/MODera/assets/uploads/profiles',
//             filename: '1752718362827_profile_image.jpg',
//             path: 'D:\\1.WebDev2025\\MODera\\assets\\uploads\\profiles\\1752718362827_profile_image.jpg',
//             size: 7829
//         }
// */