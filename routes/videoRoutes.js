import { Router } from "express";
import { fetchVideo, fetchVideos } from "../controllers/videoController.js";

const videoRouter = Router();

videoRouter.route("/").get(fetchVideos)
videoRouter.route("/:id").get(fetchVideo)

export { videoRouter }
