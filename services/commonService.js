import fs from "fs"
import { ALLOWED_THUMBNAIL_MIME_TYPES, ALLOWED_VIDEO_MIME_TYPES, MAX_THUMBNAIL_SIZE, MAX_VIDEO_SIZE, MSG_ERROR } from "../constants.js"
import { ApiError } from "../utils/ApiError.js"

export const validateFile = async (file) => {
    await fileMetadataValidation(file)

    if (!fs.existsSync(file?.path)) {
        throw new ApiError(MSG_ERROR.SERVER, 400)
    }
}

export const fileMetadataValidation = async (file) => {
    // file size validation
    if (file.size > MAX_VIDEO_SIZE) {
        throw new ApiError(MSG_ERROR.FILE_SIZE, 400)
    }
    // mime type validation
    if (!ALLOWED_VIDEO_MIME_TYPES.includes(file.mimetype)) {
        throw new ApiError(MSG_ERROR.VIDEO_MIME, 400)
    }
}

// Unlike fileMetadataValidation, this never throws — a bad thumbnail
// should not block the video upload. Caller decides what to do with
export const validateThumbnailMetadata = (thumbnail) => {
    if (!thumbnail) return null

    if (thumbnail.size > MAX_THUMBNAIL_SIZE) {
        return MSG_ERROR.FILE_SIZE
    }
    if (!ALLOWED_THUMBNAIL_MIME_TYPES.includes(thumbnail.mimetype)) {
        return MSG_ERROR.IMAGE_TYPE
    }
    return null
}

export const getPartSize = (fileSizeinMB) => {
    if (fileSizeinMB <= 100) return 10;
    if (fileSizeinMB <= 500) return 20;
    if (fileSizeinMB <= 1000) return 40;
    return 50;
}

export const getTotalParts = (fileSize, partSize) => {
    return Math.ceil(fileSize/partSize)
}