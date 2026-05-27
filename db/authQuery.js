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

export const checkValidToken = async (userId, token, url_token) => {
    return prisma.authToken.findFirst({
        where: {
            user_id: userId,
            url_token,
            token,
            used: false
        },
        select: {
            id: true,
            expiry: true
        }
    })
}

export const checkTokenCooldown = async (userId, type) => {
    return prisma.authToken.findFirst({
        where: {
            user_id: userId,
            type,
            used: false
        },
        select: {
            id: true,
            last_sent_at: true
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

export const createAuthToken = async ({ user_id, type, token, url_token, expiry, last_sent_at = null }) => {
    return prisma.authToken.create({
        data: {
            user_id,
            type,
            token,
            url_token,
            expiry,
            last_sent_at
        }
    })
}

export const updateAuthTokens = async (token, user_id, type) => {
    const whereCondition = {
        user_id,
        used: false
    }

    if (type) {
        whereCondition.type = type;
    }

    if (token) {
        whereCondition.token = token;
    }

    return prisma.authToken.updateMany({
        where: whereCondition,
        data: {
            used: true
        }
    })
}

export const updateTokenAndTime = async (id, user_id, type, token, url_token, expiry, last_sent_at) => {
    return prisma.authToken.update({
        where: {
            id,
            user_id,
            type,
            used: false
        },
        data: {
            token,
            url_token,
            expiry,
            last_sent_at
        }
    })
}