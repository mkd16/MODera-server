import { prisma } from "./database.js";

export const saveVideoQuery = async ({ title, description, visibility, path, size, userId }) => {
    return prisma.video.create({
        data: {
            title,
            description,
            path,
            visibility,
            thumbnail: 'skip',
            channel_id: "1",
            size,
            owner_id: userId,
            status: 'UPLOADED'
        }
    })
}