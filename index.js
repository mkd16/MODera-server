import dotenv from "dotenv"
import { logger } from "./utils/logger.js"
import { app } from "./app.js"
import { connectDB } from "./db/database.js"

dotenv.config()
const PORT = process.env.PORT || 9001

connectDB().then(() => {
    app.listen(PORT, () => {
        logger.info(`Server started listening on port ${PORT}`)
    })
}).catch((error) => {
    logger.error("Database connection failed:", error)
})


// NOTES
// 1. async function always return promise (they automatically wraps themselves in promise, so we apply .then in connectDB)