import multer from "multer";
import path from "path"
import fs from "fs"
import { ApiError } from "../utils/ApiError.js";
import { APP_PATH, MSG_ERROR } from "../constants.js";

const imageMimeFilter = (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/webp', 'image/png']
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true)
    } else {
        cb(new ApiError(MSG_ERROR.IMAGE_TYPE, 400), false)
    }
}

const videoMimeFilter = (req, file, cb) => {
    const allowedMimes = ['video/mp4', 'video/webm']
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true)
    } else {
        cb(new ApiError(MSG_ERROR.VIDEO_TYPE, 400), false)
    }
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const folder = APP_PATH.replace(/\\/g, "/") + '/assets/tmp/'
        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder, { recursive: true });
        }
        cb(null, folder)
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname)
        const fileName = `${Date.now()}${ext}`
        cb(null, fileName)
    }
});

export const videoUpload = multer({
    storage,
    limits: { fileSize: 500 * 1024 * 1024 },  // 500 B * 1024 KB * 1024 MB
    fileFilter: videoMimeFilter
})

// here file param only contains the metadata like fieldname, originalname, mimetype and not content
// cb: this is the callback multer is waiting for. outcomes: success cb(null, folder), failure cb(err)
// we use .replace(/\\/g, "/") because windows uses : c:\users\mohit -=> c:/users/mohit
// linux uses: home/ubuntu


// after multer finishes storing file in destination this is what req.file contins
// {
//     fieldname: "video",
//     originalname: "lecture.mp4",
//     mimetype: "video/mp4",
//     size: 324234234,
//     destination: ".../uploads/tmp",
//     filename: "abc123.mp4",
//     path: ".../uploads/tmp/abc123.mp4"
// }