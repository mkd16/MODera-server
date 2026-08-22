import { MSG_SUCCESS } from "../constants.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { getVideos } from "../services/videoService.js";

const fetchVideos = async (req, res) => {
    const videos = await getVideos()
    const responseData = {
        videos: videos
    }
    return new ApiResponse(`${MSG_SUCCESS.SUCCESS}`, responseData, 200).send(req, res)
}

export {
    fetchVideos
}