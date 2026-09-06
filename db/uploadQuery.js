import { prisma } from "./database.js";

export const getVideoQuery = async (videoId, status = null, userId = null) => {
    let whereCond = {
        id: videoId,
        owner_id: userId,
        deleted: false
    }
    if (status) {
        whereCond.status = status
    }
    return prisma.video.findFirst({
        where: whereCond,
        select: {
            id: true,
            owner_id: true,
            key: true
        }
    })
}

export const getSessionQuery = async (sessionId, status = null, userId = null, videoId = null) => {
    let whereCond = {
        id: sessionId,
        video_id: videoId,
        video : {
            owner_id: userId
        }
    }
    if (status) {
        whereCond.status = status
    }
    return prisma.uploadSession.findFirst({
        where: whereCond
    })
}

export const updateVideoQuery = async ({ id, status }) => {
    return prisma.video.update({
        where: {
            id
        },
        data: {
            status
        }
    })
}

export const saveVideoQuery = async ({ title, description, visibility, path, size, userId, status = "uploaded" }) => {
    return prisma.video.create({
        data: {
            title,
            description,
            key: path,
            visibility,
            thumbnail: 'skip',
            file_size: size,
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

export const saveUploadSessionQuery = async ({ video_id, upload_id, part_size, status, total_parts }) => {
    return prisma.uploadSession.create({
        data: {
            upload_id,
            part_size,
            total_parts,
            status,
            video: {
                connect: { id: video_id }
            }
        }
    })
}

export const updateUploadSessionQuery = async ({ id, status }) => {
    return prisma.uploadSession.update({
        where: {
            id
        },
        data: {
            status
        }
    })
}