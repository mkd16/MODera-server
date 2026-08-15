import fs from "fs";
import { MSG_ERROR, MSG_SUCCESS } from "../constants.js";
import { serverUploadService } from "../services/serverStorageService.js"
import { initiateVideoUpload, saveVideoService } from "../services/videoService.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { checkVideoExistenceOnS3, deleteFromS3, s3ClientUploadService, s3UploadService } from "../services/s3StorageService.js";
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
        let videoId = await initiateVideoUpload(videoServicePayload);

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

export {
    uploadVideo,
    uploadClientVideo,
    uploadComplete
}