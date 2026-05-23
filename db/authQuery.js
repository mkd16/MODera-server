import { prisma } from "./database.js"

export const checkTokenUsed = async (userId, token) => {
    return prisma.authToken.findFirst({
        where: {
            user_id: userId,
            token,
            used: false
        },
        select: {
            id: true,
            used: true,
        }
    })
}

export const createRefreshToken = async (userId, token) => {
    return prisma.authToken.create({
        data: {
            user_id: userId,
            type: 'refresh_token',
            token,
        }
    })
}

export const createAuthToken = async({user_id, type, token, url_token, expiry}) => {
    return prisma.authToken.create({
        data: {
            user_id,
            type,
            token,
            url_token,
            expiry
        }
    })
}

export const updateAuthTokens = async(token, user_id) => {
    return prisma.authToken.updateMany({
        where: {
            user_id,
            token,
            used: false
        },
        data: {
            used: true
        }
    })
}