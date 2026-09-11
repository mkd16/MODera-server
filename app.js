import express from "express"
import { errorHandler } from "./middlewares/errorHandler.js"
import { logger } from "./utils/logger.js"
import cookieParser from "cookie-parser"
import morgan from "morgan"
import helmet from "helmet"
import cors from "cors"     // Cross Origin Resource Sharing

const app = express()

/* middlewares */
app.use(helmet())
app.use(express.json())     // parse the incoming application/json data into javascript object
app.use(express.urlencoded({ extended: true })) // parse URL-encoded(form data) into javascript object
// these populate the req.body property for the route handlers
// Without these:
// req.body
//      → undefined
// API sends data → never reaches controllers → 400 or 500 errors.
// ------------------------------------------------------------------------------------------
const corsOptions = {
    origin: process.env.FRONTEND_URL,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
    exposedHeaders: ["Set-Cookie"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
}
app.use(cors(corsOptions))
app.use(cookieParser())
// By default, browsers block cross-origin requests from sending these credentials (cookies, auth header, etc) for security reasons. Enabling this option creates a "handshake" between the client and server to allow them.
// when credentials true the cors cannot use wildcard (*) must specify the origin
// both frontend and backend needs to opt credentials true (Axios/XHR: withCredentials: true....fetch: credentials: 'include')
// ------------------------------------------------------------------------------------------

/* piping morgan with winston */
app.use(morgan('combined', {
    stream: {
        write: (message) => {
            logger.info(message)
        }
    }
}));
// ------------------------------------------------------------------------------------------

/* Routing */
app.get('/api/v1/health', (req, res) => {
    res.json({ succes: true, data: 'Backend is working fine.🚀' });
})

import { authRouter } from "./routes/authRoutes.js"
import { uploadRouter } from "./routes/uploadRoutes.js"
import { videoRouter } from "./routes/videoRoutes.js"

app.use("/api/v1/auth/", authRouter)
app.use("/api/v1/upload/", uploadRouter)
app.use("/api/v1/videos/", videoRouter)
// app.use("/api/v1/users/", userRouter)
// this middleware is mounting of userRoutes based on endpoint prefix
// ------------------------------------------------------------------------------------------

/* global error handler */
app.use(errorHandler)

export { app }

/*------------------------------------------------------------------------------------------- 
NOTES: 
1. req
    Property	        Description

    req.method	        HTTP method (e.g. "POST")
    req.url	            Request URL path
    req.headers     	HTTP headers object
    req.body        	(Undefined by default — set by middleware)
    req.query       	URL query params (?key=value)
    req.params      	Route parameters (/user/:id → req.params.id)
    req.cookies     	(If using cookie-parser)
    req.rawHeaders      Raw headers array 
*/