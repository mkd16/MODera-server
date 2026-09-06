import { MSG_ERROR } from "../constants.js"
import { getSessionQuery, getVideoQuery, saveUploadSessionQuery, saveVideoQuery, updateUploadSessionQuery, updateVideoQuery } from "../db/uploadQuery.js"
import { ApiError } from "../utils/ApiError.js"
import { logger } from "../utils/logger.js"
import { getPartSize, getTotalParts } from "./commonService.js"

export const saveVideoService = async (payload) => {
    if (payload && payload.path) {
        await validateVideoMetaData(payload)
        let { title, description, visibility, path, size, userId } = payload
        await saveVideoQuery({
            title, description, visibility, path, size, userId
        })
        return true
    } else {
        throw new ApiError(MSG_ERROR.FILE_SAVE, 400)
    }
}

export const initiateVideoUploadService = async (payload) => {
    await validateVideoMetaData(payload?.metadata)
    let { title, description, visibility } = payload?.metadata
    let { size } = payload?.metadata?.fileData
    let userId = payload?.user.id;
    let path = payload?.key;

    let video;
    try {
        video = await saveVideoQuery({
            title, description, visibility, path, size, userId, status: "initiated"
        })
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.SERVER, 500)
    }
    return video.id;
}

export const getVideos = async () => {
    try {
        const videos = await getVideosQuery()
        return videos
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.SERVER, 500)
    }
}

const validateVideoMetaData = async (payload) => {
    let { title, description, visibility } = payload

    if (!title || !visibility) {
        throw new ApiError(MSG_ERROR.MISSING_FIELDS, 400)
    }

    if (title.trim().length < 3 || title.trim().length > 100) {
        throw new ApiError(MSG_ERROR.TITLE_LENGTH, 400)
    }

    return true
}

export const multipartVideoUploadService = async (payload) => {
    await validateVideoMetaData(payload?.metadata)

    let { title, description, visibility } = payload?.metadata
    let { size } = payload?.metadata?.fileData
    let userId = payload?.user.id
    let path = payload?.key
    let uploadId = payload?.uploadId

    let partSize = getPartSize(size / 1024 / 1024)
    let totalParts = getTotalParts(payload.metadata.fileData.size / 1024 / 1024, partSize)
    let sessionData = [];

    try {
        const video = await saveVideoQuery({
            title, description, visibility, path, size, userId, status: "initiated"
        })
        sessionData = await saveUploadSessionQuery({
            video_id: video.id,
            upload_id: uploadId,
            part_size: partSize,
            total_parts: totalParts,
            status: 'initiated'
        })
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.SERVER, 500)
    }
    return { partSize, sessionId: sessionData.id, videoId: sessionData.video_id, totalParts };
}

export const checkVideoAndSessionStatus = async (payload) => {
    if (payload?.body?.videoId && payload?.body?.sessionId) {
        const video = await getVideoQuery(payload?.body?.videoId, payload.status, payload?.userId)
        const session = await getSessionQuery(payload?.body?.sessionId, payload.status, payload?.userId, payload?.body?.videoId)

        if (!video || !session) {
            throw new ApiError(MSG_ERROR.SERVER, 500)
        }
        return { key: video.key, totalParts: session.total_parts, uploadId: session.upload_id }
    }
    throw new ApiError(MSG_ERROR.SERVER, 400)
}

export const updateVideoAndSessionStatus = async (payload) => {
    try {
        await updateUploadSessionQuery({ id: payload?.body?.sessionId, status: payload?.status })
        await updateVideoQuery({ id: payload?.body?.videoId, status: payload?.status })
    } catch (error) {
        throw new ApiError(MSG_ERROR.SERVER, 500)
    }
}