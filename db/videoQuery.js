import { prisma } from "./database.js";

// Watch page lookup. A video is playable only when the upload finished
// (status "uploaded"), it is public, and it has not been soft-deleted.
// `key` is selected here so the service can sign it, but it must never
// leave the service layer.
export const getPlayableVideoQuery = async (videoId) => {
    return prisma.video.findFirst({
        where: {
            id: videoId,
            deleted: false,
            status: "uploaded",
            visibility: "public",
        },
        select: {
            id: true,
            title: true,
            description: true,
            visibility: true,
            key: true,
            thumbnail: true,
            duration: true,
            file_size: true,
            created_at: true,
            channel: {
                select: {
                    id: true,
                    name: true,
                },
            },
            owner: {
                select: {
                    id: true,
                    username: true,
                },
            },
        },
    });
};
