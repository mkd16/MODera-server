import { Router } from "express";
import { videoUpload } from "../middlewares/upload.js";
import { 
    getPresignedUrls, 
    initiateMultipartUpload, 
    uploadClientVideo, 
    uploadComplete, 
    uploadVideo,
    completeUpload
} from "../controllers/uploadController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const uploadRouter = Router();

uploadRouter.route("/").post(isAuthenticated, videoUpload.single("video"), uploadVideo)
uploadRouter.route("/client").post(isAuthenticated, uploadClientVideo)
// uploadRouter.route("/complete").post(isAuthenticated, uploadComplete)    
uploadRouter.route("/multipart").post(isAuthenticated, initiateMultipartUpload)
uploadRouter.route("/getPresignedUrlBatch").post(isAuthenticated, getPresignedUrls)
uploadRouter.route("/complete").post(isAuthenticated, completeUpload)

export { uploadRouter }