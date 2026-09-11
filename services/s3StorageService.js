import fs from "fs"
import { CompleteMultipartUploadCommand, CreateMultipartUploadCommand, DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, ListPartsCommand, PutObjectCommand, S3Client, UploadPartCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { ApiError } from "../utils/ApiError.js"
import { ALLOWED_VIDEO_MIME_TYPES, MSG_ERROR, THUMBNAIL_MIME_MAP, VIDEO_MIME_MAP } from "../constants.js"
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

const createKey = async (filename, mimeType, userId) => {
    let ext = path.extname(filename)
    if (!ext) {
        ext = VIDEO_MIME_MAP[mimeType] ?? "mp4";
    }
    let key = "uploads/" + userId + "/" + `${Date.now()}` + ext;
    return key
}

export const s3ClientUploadService = async (payload) => {
    await fileMetadataValidation(payload.file)

    let key = await createKey(payload?.file?.name, payload?.file?.mimetype, payload?.user?.id)

    const uploadConfig = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
        ContentType: payload.file.mimetype,
    }
    let presignedURL = await createPreSignedURL(uploadConfig)
    return { presignedURL, key }
}

export const createThumbnailKey = (thumbnail, userId) => {
    let ext = path.extname(thumbnail.name) || "." + (THUMBNAIL_MIME_MAP[thumbnail.mimetype] ?? "jpg")
    return "thumbnails/" + userId + "/" + Date.now() + ext
}

export const generateThumbnailPresignedUrl = async (key) => {
    const uploadConfig = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key
    }
    return await createPreSignedURL(uploadConfig)
}

export const checkVideoExistenceOnS3 = async (payload, userId) => {
    let video;
    try {
        video = await getVideoQuery(payload.videoId, null, userId)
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
            await updateVideoQuery({ id: video.id, status: 'uploaded' })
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
        return await getSignedUrl(s3Client, new PutObjectCommand(config), { expiresIn: process.env.AWS_PUT_SIGNED_URL_EXPIRY })
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.SERVER, 500)
    }
}

export const getPresignedURL = async (config) => {
    try {
        return await getSignedUrl(s3Client, new GetObjectCommand(config), { expiresIn: process.env.AWS_GET_SIGNED_URL_EXPIRY })
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.SERVER, 500)
    }
}

const createPartUploadURL = async (config) => {
    try {
        return await getSignedUrl(s3Client, new UploadPartCommand(config), { expiresIn: process.env.AWS_PART_URL_EXPIRY })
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

// -----------------------------------------------------------------------------------------------

export const initiateMultipartService = async (payload) => {
    await fileMetadataValidation(payload.file)

    let key = await createKey(payload?.file?.name, payload?.file?.mimetype, payload?.user?.id)

    const uploadConfig = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
        ContentType: payload?.file?.mimetype ?? "video/mp4"
    }

    try {
        const command = new CreateMultipartUploadCommand(uploadConfig)
        const response = await s3Client.send(command)

        if (response && response.UploadId) {
            const uploadId = response.UploadId
            return { uploadId, key }
        }
        return ""
    } catch (error) {
        throw error
    }
}

export const generateBatchUrls = async (payload) => {
    let partUrls = []

    let config = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: payload.key,
        UploadId: payload.uploadId,
    }
    for (const item of payload.body.range) {
        config.PartNumber = item;
        const url = await createPartUploadURL(config)
        if (url) {
            partUrls.push({
                partNumber: item,
                url
            })
        } else {
            throw new ApiError(MSG_ERROR.SERVER, 500)
        }
    }
    return partUrls
}

export const listParts = async (payload) => {
    const config = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: payload.key,
        UploadId: payload.uploadId
    }

    let missingParts = []
    let successfulUploads = []
    let missingPartUrls = []
    try {
        const response = await s3Client.send(new ListPartsCommand(config))
        successfulUploads = response.Parts ?? []        // {PartNumber, LastModified, ETag, Size}
        const uploadedPartNumbers = successfulUploads ? successfulUploads.map(part => part.PartNumber) : []

        for (let i = 1; i <= payload.totalParts; ++i) {
            if (!uploadedPartNumbers.includes(i)) {
                missingParts.push(i)
            }
        }

        if (missingParts && missingParts.length > 0) {
            const batchUrlPayload = {
                body: {
                    range: missingParts,
                },
                key: payload.key,
                uploadId: payload.uploadId,
            }
            missingPartUrls = await generateBatchUrls(batchUrlPayload)
        }
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.SERVER, 500)
    }

    return { missingPartUrls, successfulUploads }
}

export const completeMultipart = async (payload) => {
    const config = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: payload.key,
        UploadId: payload.uploadId,
        MultipartUpload: {
            Parts: payload.uploadedParts
        }
    }

    try {
        const response = await s3Client.send(new CompleteMultipartUploadCommand(config))
        return response
    } catch (error) {
        logger.error(error)
        throw new ApiError(MSG_ERROR.SERVER, 500)
    }
}

// {
//   '$metadata': {
//     httpStatusCode: 200,
//     requestId: 'RZZPNDK8VFE88QYR',
//     extendedRequestId: 'wBrvJmEKH9FXdHVqPDNuTi/aEh9Qw/b/ZjrQd4K/EfdWPpPFjd+qPWR7QppnYI9crYQu/0HkYeXzgAKetVgjUYo50LpZnSf4',
//     cfId: undefined,
//     attempts: 1,
//     totalRetryDelay: 0
//   },
//   ServerSideEncryption: 'AES256',
//   Bucket: 'modera-app',
//   Key: 'uploads/b3f9c622-df0f-4e73-8074-d236ae99a16e/1787598847151.mp4',
//   UploadId: 'CJtJ1B8Ty4r2XNjo4Asd5G7Y54LjNk6cKga.xymisFj6z1A7CD4hvvG0uuCMF5qGrAFTYMZfHCO.NO3XEweHMgUiCdfRlZVnxRRHst5nICIzYW2xX0SrlxdiC1DgC366'}