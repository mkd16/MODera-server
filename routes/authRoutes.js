import { Router } from "express";
import { refreshTokens, loginUser, registerUser, logoutUser, verifyUser } from "../controllers/auth/authController.js"

const authRouter = Router();

authRouter.route('/refresh').post(refreshTokens)

authRouter.route('/register').post(registerUser)
authRouter.route('/login').post(loginUser)
authRouter.route('/logout').post(logoutUser)
authRouter.route('/verify').post(verifyUser)
// authRouter.route('/forgotPassword').post(forgotPassword)

export { authRouter }
