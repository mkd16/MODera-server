import { Router } from "express";
import { refreshTokens, loginUser, registerUser, logoutUser } from "../controllers/auth/authController.js"
import { isAuthenticated } from "../middlewares/auth.js";

const authRouter = Router();

authRouter.route('/refresh').post(refreshTokens)

authRouter.route('/register').post(registerUser)
authRouter.route('/login').post(loginUser)
authRouter.route('/logout').post(isAuthenticated, logoutUser)
// authRouter.route('/verify').post(verifyUser)
// authRouter.route('/checkLogin').post(checkLogin)
// authRouter.route('/updateProfile').post(isAuthenticated, updateUserProfile)
// authRouter.route('/updatePassword').post(isAuthenticated, updateUserPassword)
// authRouter.route('/forgotPassword').post(forgotPassword)

export { authRouter }
