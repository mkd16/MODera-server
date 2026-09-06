import fs from "fs"
import { ALLOWED_VIDEO_MIME_TYPES, MAX_VIDEO_SIZE, MSG_ERROR } from "../constants.js"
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

export const getPartSize = (fileSizeinMB) => {
    if (fileSizeinMB <= 100) return 10;
    if (fileSizeinMB <= 500) return 20;
    if (fileSizeinMB <= 1000) return 40;
    return 50;
}

export const getTotalParts = (fileSize, partSize) => {
    return Math.ceil(fileSize/partSize)
}