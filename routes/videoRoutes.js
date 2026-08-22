import { Router } from "express";
import { fetchVideos } from "../controllers/videoController.js";

const videoRouter = Router();

videoRouter.route("/").get(fetchVideos)

export { videoRouter }