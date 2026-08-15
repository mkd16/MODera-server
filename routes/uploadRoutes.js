import { Router } from "express";
import { videoUpload } from "../middlewares/upload.js";
import { uploadClientVideo, uploadComplete, uploadVideo } from "../controllers/uploadController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const uploadRouter = Router();

uploadRouter.route("/").post(isAuthenticated, videoUpload.single("video"), uploadVideo)
uploadRouter.route("/client").post(isAuthenticated, uploadClientVideo)
uploadRouter.route("/complete").post(isAuthenticated, uploadComplete)

export { uploadRouter }