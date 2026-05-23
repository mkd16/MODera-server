import dotenv from "dotenv"
dotenv.config()
import { logger } from "./utils/logger.js"
const { app } = await import("./app.js")
const { connectDB } = await import("./db/database.js")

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