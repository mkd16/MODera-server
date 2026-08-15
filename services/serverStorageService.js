// Tasks
// 1. validate file along with existense checking in tmp folder
// 2. move file from tmp to /uploads folder
// 3. delete the file from tmp folder if everthing is fine
// 4. proper response for further processing

import fs from "fs"
import { APP_PATH, MSG_ERROR } from "../constants.js"
import { ApiError } from "../utils/ApiError.js"
import { validateFile } from "./commonService.js"

export const serverUploadService = async (payload) => {
    if (payload && payload?.filename && payload?.userId) {
        await validateFile(payload)
        const newPath = await moveFile(payload)

        return newPath
    } else {
        throw new ApiError(MSG_ERROR.MISSING_FILE, 400)
    }
}

const moveFile = async (file) => {
    try {
        const destinationFolder = APP_PATH.replace(/\\/g, "/") + "/assets/uploads/";
        const fileName = file.userId + '_' + file.filename;
        if (!fs.existsSync(destinationFolder)) {
            fs.mkdirSync(destinationFolder, { recursive: true })
        }
        const newPath = destinationFolder + fileName;
        await fs.promises.rename(file.path, newPath)

        return newPath
    } catch (error) {
        throw new ApiError(MSG_ERROR.FILE_SAVE, 400)
    }
}

