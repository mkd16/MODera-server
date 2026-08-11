import fs from "fs"
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { ApiError } from "../utils/ApiError.js"
import { MSG_ERROR } from "../constants.js"
import { validateFile } from "./commonService.js"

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
        if (fs.existsSync(payload.path)) {
            fs.unlinkSync(payload.path)
        }
        throw error
    }

}

const uploadOnS3 = async (config) => {
    try {
        await s3Client.send(new PutObjectCommand(config))
    } catch (error) {
        throw new ApiError(MSG_ERROR.FILE_SAVE, 400)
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
        throw new ApiError(MSG_ERROR.FILE_SAVE, 400)
    }
}