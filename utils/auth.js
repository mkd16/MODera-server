import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { createRefreshToken } from "../db/authQuery.js";

export const verifyToken = (token, secret) => {
    try {
        return jwt.verify(token, secret);
    } catch (error) {
        return null
    }
}

export const hashValue = async (value) => {
    return await bcrypt.hash(value, 9)
}

export const matchPassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
}

export const options = {
    httpOnly: true,
    secure: process.env.IS_DEV == '1' ? false : true,
    ...(process.env.IS_DEV == '1' ? {} : { sameSite: 'none' })
}

export const generateAccessAndRefreshToken = async (user) => {
    const accessToken = generateAccessToken(user)
    const refreshToken = generateRefreshToken(user)
    const tokenInfo = await createRefreshToken(user?.id, refreshToken)
    return { accessToken, refreshToken }
}

export const generateAccessToken = (user) => {
    return jwt.sign(
        {
            id: user?.id,
            name: user?.name,
            username: user?.username,
            email: user?.email,
            verified: user?.verified,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN
        }
    );
}

export const generateRefreshToken = (user) => {
    return jwt.sign(
        {
            id: user.id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN
        }
    );
}