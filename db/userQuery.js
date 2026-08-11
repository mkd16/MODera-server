import { prisma } from "./database.js";

const defaultSelect = {
    id: true,
    name: true,
    username: true,
    email: true,
    verified: true,
    profile: true,
    on_s3: true,
    deleted: true,
}

export const getUserById = async (id) => {
    return prisma.user.findUnique({
        where: {
            id,
            deleted: false
        },
        select: defaultSelect
    })
}

export const getUserByEmail = async (email) => {
    return prisma.user.findFirst({
        where: {
            deleted: false,
            email
        },
        select: { ...defaultSelect, password: true }
    })
}

export const getUserByUsername = async (username) => {
    return prisma.user.findFirst({
        where: {
            deleted: false,
            username
        },
        select: { ...defaultSelect, password: true }
    })
}

export const createUser = async ({ name, username, email, password }) => {
    return prisma.user.create({
        data: {
            name,
            username,
            email,
            password
        },
        select: defaultSelect
    })
}

export const verifyUser = async (id) => {
    return prisma.user.update({
        where: {
            id
        },
        data: {
            verified: true
        }
    })
}