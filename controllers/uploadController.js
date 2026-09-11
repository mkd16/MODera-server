import fs, { stat } from "fs";
import { MSG_ERROR, MSG_SUCCESS } from "../constants.js";
import { serverUploadService } from "../services/serverStorageService.js"
import { checkVideoAndSessionStatus, initiateVideoUploadService, multipartVideoUploadService, saveVideoService, updateVideoAndSessionStatus } from "../services/videoService.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { checkVideoExistenceOnS3, completeMultipart, deleteFromS3, generateBatchUrls, generateThumbnailPresignedUrl, initiateMultipartService, listParts, s3ClientUploadService, s3UploadService } from "../services/s3StorageService.js";
import { logger } from "../utils/logger.js";

const uploadVideo = async (req, res) => {
    let newPath
    const uploadOn = process.env.UPLOAD_ON

    try {
        let uploadServicePayload = {}
        let videoServicePayload = {}

        if (req.file && req.body && Object.keys(req.body).length > 0) {
            const userId = req?.verifiedUser?.id;
            if (userId) {
                uploadServicePayload = { ...req.file, userId }

                if (uploadOn === 'server') {
                    newPath = await serverUploadService(uploadServicePayload)
                } else if (uploadOn === 's3') {
                    newPath = await s3UploadService(uploadServicePayload)
                }

                videoServicePayload = { ...uploadServicePayload, path: newPath, ...req.body }
                await saveVideoService(videoServicePayload)

                return new ApiResponse(`${MSG_SUCCESS.VIDEO_UPLOADED}`, {}, 200)
                    .send(req, res)
            } else {
                throw new ApiError(MSG_ERROR.UNAUTHORIZED, 401)
            }
        }
        throw new ApiError(MSG_ERROR.MISSING_FIELDS, 400)
    } catch (error) {
        try {
            if (newPath) {
                if (uploadOn === 'server') {
                    if (fs.existsSync(newPath)) {
                        await fs.promises.unlink(newPath)
                    }
                } else {
                    await deleteFromS3(newPath)
                }
            } else if (req.file?.path && fs.existsSync(req.file.path)) {
                await fs.promises.unlink(req.file.path)
            }
        } catch (cleanupError) {
            logger.error(cleanupError)
        }
        throw error
    }
}

const uploadClientVideo = async (req, res) => {
    if (req.body?.fileData) {
        let uploadServicePayload = { user: req?.verifiedUser, file: req.body?.fileData };
        let videoServicePayload = { user: req?.verifiedUser, metadata: req.body};

        const { presignedURL, key } = await s3ClientUploadService(uploadServicePayload);
        videoServicePayload.key = key;
        let videoId = await initiateVideoUploadService(videoServicePayload);

        let response = {
            videoId,
            presignedURL
        }

        return new ApiResponse(`${MSG_SUCCESS.SUCCESS}`, response, 200).send(req, res)
    }
    throw new ApiError(MSG_ERROR.MISSING_FIELDS, 400)
}

const uploadComplete = async (req, res) => {
    if (req.body?.videoId) {
        await checkVideoExistenceOnS3(req.body, req?.verifiedUser?.id)
        return new ApiResponse(`${MSG_SUCCESS.VIDEO_UPLOADED}`, {}, 200).send(req, res)
    }
    throw new ApiError(MSG_ERROR.MISSING_FIELDS, 400)
}

const initiateMultipartUpload = async (req, res) => {
    if (req.body?.fileData) {
        let uploadServicePayload = { user: req?.verifiedUser, file: req.body.fileData }
        let videoServicePayload = { user: req?.verifiedUser, metadata: req.body}

        const {uploadId, key} = await initiateMultipartService(uploadServicePayload)

        videoServicePayload.uploadId = uploadId
        videoServicePayload.key = key
        const {partSize, sessionId, videoId, totalParts, thumbnailError} = await multipartVideoUploadService(videoServicePayload)

        const response = {partSize, sessionId, videoId, totalParts, thumbnailError}

        return new ApiResponse(`${MSG_SUCCESS.SUCCESS}`, response, 200).send(req, res)
    }
    throw new ApiError(MSG_ERROR.MISSING_FIELDS, 400)
}

const getPresignedUrls = async (req, res) => {
    if (req && req.body) {
        const {key, totalParts, uploadId} = await checkVideoAndSessionStatus({body: req.body, userId: req.verifiedUser.id, status: 'initiated'})
        const partUrls = await generateBatchUrls({body: req.body, key, totalParts, uploadId})

        return new ApiResponse(`${MSG_ERROR.SUCCESS}`, partUrls, 200).send(req, res)
    }
    throw new ApiError(MSG_ERROR.SERVER, 400)
}

const completeUpload = async (req, res) => {
    try {
        if (req && req.body) {
            const {key, totalParts, uploadId, thumbnail} = await checkVideoAndSessionStatus({body: req.body, userId: req.verifiedUser.id, status: 'initiated'})
            const {missingPartUrls, successfulUploads} = await listParts({key, totalParts, uploadId, body: req.body})

            if (missingPartUrls && missingPartUrls.length > 0) {
                return new ApiResponse(`${MSG_ERROR.PENDING_UPLOAD}`, { status: "pending", missingPartUrls }, 200).send(req, res)
            } else {
                let uploadedParts = successfulUploads
                .map((item) => {return {ETag: item.ETag, PartNumber: item.PartNumber}})
                .sort((a,b) => a.PartNumber - b.PartNumber)

                await completeMultipart({uploadedParts, key, uploadId})
                await updateVideoAndSessionStatus({body: req.body, status: "uploaded"});

                const presignedThumbnailURL = thumbnail ? await generateThumbnailPresignedUrl(thumbnail) : null

                return new ApiResponse(`${MSG_SUCCESS.SUCCESS}`, { status: "complete", presignedThumbnailURL }, 200).send(req, res)
            }
        }
    } catch (error) {
        const exists = await checkVideoAndSessionStatus({body: req.body, userId: req?.verifiedUser?.id, status: "uploaded"})
        if (!exists || Object.keys(exists).length <= 0) {
            await updateVideoAndSessionStatus({body: req.body, status: "failed"})
        }
    }
    throw new ApiError(MSG_ERROR.GENERAL, 400)
}

export {
    uploadVideo,
    uploadClientVideo,
    uploadComplete,
    initiateMultipartUpload,
    getPresignedUrls,
    completeUpload
}