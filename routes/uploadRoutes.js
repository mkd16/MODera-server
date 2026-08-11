import { Router } from "express";
import { videoUpload } from "../middlewares/upload.js";
import { uploadVideo } from "../controllers/uploadController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const uploadRouter = Router();

uploadRouter.route("/").post(isAuthenticated, videoUpload.single("video"), uploadVideo)

export { uploadRouter }