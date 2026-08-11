import { Router } from "express";
import { refreshTokens, loginUser, registerUser, logoutUser, verifyUser, resendOtp } from "../controllers/auth/authController.js"

const authRouter = Router();

authRouter.route('/refresh').post(refreshTokens)

authRouter.route('/login').post(loginUser)
authRouter.route('/register').post(registerUser)
authRouter.route('/logout').post(logoutUser)
authRouter.route('/verify').post(verifyUser)
authRouter.route('/resend-otp').post(resendOtp)

export { authRouter }
