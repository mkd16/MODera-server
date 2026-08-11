import { MSG_ERROR } from "../constants.js"
import { saveVideoQuery } from "../db/uploadQuery.js"
import { ApiError } from "../utils/ApiError.js"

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