import fs from "fs";
import { MSG_ERROR, MSG_SUCCESS } from "../constants.js";
import { serverUploadService } from "../services/serverStorageService.js"
import { saveVideoService } from "../services/videoService.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { deleteFromS3, s3UploadService } from "../services/s3StorageService.js";

const uploadVideo = async (req, res) => {
    try {
        let uploadServicePayload = {}
        let videoServicePayload = {}

        let newPath
        const uploadOn = process.env.UPLOAD_ON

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
        if (newPath) {
            if (uploadOn == 'server') {
                await fs.promises.exist(newPath)
                await fs.promises.unlink(newPath)
            } else {
                await deleteFromS3(newPath)
            }
        } else {
            await fs.promises.exist(req.file.path)
            await fs.promises.unlink(req.file.path)
        }
        throw error
    }
}

export {
    uploadVideo
}