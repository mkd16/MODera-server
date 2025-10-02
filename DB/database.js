import mongoose from "mongoose"
import { MSG_ERROR } from "../constants.js"
import { logger } from "../utils/logger.js"

/* DB Connection */
export const connectDB = async function (){
    try {
        await mongoose.connect(`${process.env.MONGO_URI}/${process.env.DB_NAME}`)
        logger.info(`Database Connected.`)
        console.log('Database Connected.')
    } catch (error) {
        console.log('Error occured while connectiong Database.')
        logger.error(`${MSG_ERROR.DB_CONNECTION} \n ${error.message}`)
    }
}