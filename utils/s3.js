import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { ApiError } from "./ApiError.js";
import dotenv from "dotenv"
import fs from "fs"
import { APP_PATH } from "../constants.js";
import path from "path";

dotenv.config()

const clientS3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
})

const putObject = async(body, key, contentType, req, userDetails) => {
    const uploadParams = {
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
        Body: body,
        ContentType: contentType || 'image/jpg'
    }
    try {
        await clientS3.send(new PutObjectCommand(uploadParams))
        return `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploadParams.Key}`
    } catch (error) {
        let filePath = ''
        if(req && req.file && req.file.path) {
            const folder = APP_PATH.replace(/\\/g, "/") + (req.uploadPath || '/assets/uploads') + `/user_${userDetails._id}/`
            if(!fs.existsSync(folder)){
                fs.mkdirSync(folder);
            }
            const ext = path.extname(req.file.filename)
            filePath = folder + `profile_${Date.now()}${ext}`
            await fs.promises.writeFile(filePath, body).catch(()=>{})
        }
        if(filePath){
            const localKey = filePath.split('MODera/')[1]
            return `http://localhost:9000/${localKey}`
        }
        return false
    }
}

export {
    putObject
}