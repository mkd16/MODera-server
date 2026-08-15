import { prisma } from "./database.js";

export const getVideoQuery = async(videoId) => {
    return prisma.video.findFirst({
        where: {
            id: videoId,
            deleted: false
        },
        select: {
            id: true,
            path: true,
            owner_id: true
        }
    })
}

export const updateVideoQuery = async (videoId, status) => {
    return prisma.video.update({
        where: {
            id: videoId
        },
        data: {
            status
        }
    })
}

export const saveVideoQuery = async ({ title, description, visibility, path, size, userId, status="UPLOADED" }) => {
    return prisma.video.create({
        data: {
            title,
            description,
            path,
            visibility,
            thumbnail: 'skip',
            size,
            status,
            channel: {
                connect: { id: "1" } // or whatever your Channel unique identifier is
            },
            owner: {
                connect: { id: userId }
            }
        }
    })
}