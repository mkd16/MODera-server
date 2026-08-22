import { MSG_ERROR } from "../constants.js"
import { getVideosQuery, saveVideoQuery } from "../db/uploadQuery.js"
import { ApiError } from "../utils/ApiError.js"
import { logger } from "../utils/logger.js"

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

export const initiateVideoUpload = async (payload) => {
    await validateVideoMetaData(payload?.metadata)
    let { title, description, visibility } = payload?.metadata
    let { size } = payload?.metadata?.fileData
    let userId = payload?.user.id;
    let path = payload?.key;

    let video;
    try {
        video = await saveVideoQuery({
            title, description, visibility, path, size, userId, status: "INITIATED"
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