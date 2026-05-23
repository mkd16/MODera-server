import multer from "multer";
import path from "path"
import fs from "fs"
import { ApiError } from "../utils/ApiError.js";
import { APP_PATH, MSG_ERROR } from "../constants.js";

const mimeFilter = (req, file, cb) => {
    if(req.fileType == 'image'){
        const allowedMimes = ['image/jpeg', 'image/jpg', 'image/webp', 'image/png']
        if(allowedMimes.includes(file.mimetype)){
            cb(null, true)
        } else {
            cb(new ApiError(MSG_ERROR.IMAGE_TYPE, 400), false)
        }
    } else {
        cb(new ApiError(MSG_ERROR.IMAGE_TYPE, 400), false)
    }
}

const storage = multer.diskStorage({
    destination: (req, file, cb)=>{
        const folder = APP_PATH.replace(/\\/g, "/") + (req.uploadPath || '/assets/uploads/')
        if(!fs.existsSync(folder)){
            fs.mkdirSync(folder);
        }
        cb(null, folder)
    }, 
    filename: (req, file, cb)=>{
        const ext = path.extname(file.originalname)
        const name = `${Date.now()}${ext}`
        const fileName = req.fileName || name
        cb(null, fileName)
    }
});

export const uploadImages = multer({
    storage,
    limits: {fileSize: 5*1024*1024},     // 5 MB
    fileFilter: mimeFilter
})

export const upload = multer({
    storage,
    limits: { fileSize: 50*1024*1024 },  // 50 MB
    fileFilter: mimeFilter
})