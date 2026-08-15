import fs from "fs"
import { DeleteObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { ApiError } from "../utils/ApiError.js"
import { ALLOWED_VIDEO_MIME_TYPES, MSG_ERROR, VIDEO_MIME_MAP } from "../constants.js"
import { fileMetadataValidation, validateFile } from "./commonService.js"
import path from "path"
import { getVideoQuery, updateVideoQuery } from "../db/uploadQuery.js"
import { logger } from "../utils/logger.js"

const s3Client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
})

export const s3UploadService = async (payload) => {
    // validate, readStream, put object command config, send, delete tmp file
    try {
        if (payload) {
            await validateFile(payload)

            await fs.promises.access(payload.path)
            const readStream = fs.createReadStream(payload.path)
            const key = "uploads/" + payload.userId + "/" + payload.filename

            const uploadConfig = {
                Bucket: process.env.S3_BUCKET_NAME,
                Key: key,
                Body: readStream,
                ContentType: payload.mimetype
            }

            await uploadOnS3(uploadConfig)

            await fs.promises.unlink(payload.path)

            return key;
        }

        throw new ApiError(MSG_ERROR.MISSING_FIELDS, 400)
    } catch (error) {
        if (payload?.path && fs.existsSync(payload.path)) {
            fs.unlinkSync(payload.path)
        }
        throw error
    }

}

export const s3ClientUploadService = async (payload) => {
    await fileMetadataValidation(payload.file)
    let ext = path.extname(payload.file.name)
    if (!ext) {
        ext = VIDEO_MIME_MAP[payload.file.mimetype] ?? "mp4";
    }
    let key = "uploads/" + payload.user.id + "/" + `${Date.now()}` + ext;
    const uploadConfig = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
        ContentType: payload.file.mimetype,
    }
    let presignedURL = await createPreSignedURL(uploadConfig)
    return {presignedURL, key}
}

export const checkVideoExistenceOnS3 = async (payload, userId) => {
    let video;
    try {
        video = await getVideoQuery(payload.videoId)
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.FILE_SAVE, 500)
    }

    if (!video) {
        throw new ApiError(MSG_ERROR.FILE_SAVE, 400)
    }

    if (video.owner_id !== userId) {
        throw new ApiError(MSG_ERROR.UNAUTHORIZED, 403)
    }

    const config = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: video.path
    }

    const result = await checkVideoExistence(config);
    if (result && result.ContentType && ALLOWED_VIDEO_MIME_TYPES.includes(result.ContentType)) {
        try {
            await updateVideoQuery(video.id, 'UPLOADED')
        } catch (error) {
            logger.error(error)
            throw new ApiError(MSG_ERROR.FILE_SAVE, 500)
        }
    } else {
        throw new ApiError(MSG_ERROR.FILE_SAVE, 400)
    }
    return true;
}

const checkVideoExistence = async (config) => {
    try {
        return await s3Client.send(new HeadObjectCommand(config))
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.FILE_SAVE, 500)
    }
}

const createPreSignedURL = async (config) => {
    try {
        return await getSignedUrl(s3Client, new PutObjectCommand(config), {expiresIn: process.env.AWS_SIGNED_URL_EXPIRY})
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.SERVER, 500)
    }
}


const uploadOnS3 = async (config) => {
    try {
        await s3Client.send(new PutObjectCommand(config))
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.FILE_SAVE, 500)
    }
}

export const deleteFromS3 = async (key) => {
    try {
        let config = {
            Bucket: process.env.S3_BUCKET_NAME,
            Key: key
        }
        await s3Client.send(new DeleteObjectCommand(config))
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.FILE_SAVE, 500)
    }
}