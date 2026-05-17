import { MSG_ERROR } from "../constants.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyToken } from "../utils/auth.js";
import { getUserById } from "../db/userQuery.js";

const isAuthenticated = async(req, res, next)=>{
    try {
        const token = req.headers?.authorization?.replace('Bearer ', '');

        if(!token){
            throw new ApiError(`${MSG_ERROR.UNAUTHORIZED}`, 401)
        }
    
        const decodedToken = verifyToken(token, process.env.ACCESS_TOKEN_SECRET)
        if(!decodedToken || !decodedToken.id) {
            throw new ApiError(`${MSG_ERROR.UNAUTHORIZED}`, 401)
        }

        const user = await getUserById(decodedToken.id)
    
        if(!user){
            throw new ApiError(`${MSG_ERROR.DOES_NOT_EXISTS}`)
        }

        req.verifiedUser = user

        next()
    } catch (error) {
        throw error
    }
}

export { isAuthenticated }