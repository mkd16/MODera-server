import { Router } from "express";
import { 
    registerUser, 
    verifyUser, 
    loginUser, 
    checkLogin,
    logoutUser, 
    updateUserProfile, 
    updateUserPassword, 
    forgotPassword 
} from "../controllers/usersController.js";
import { isAuthenticated } from "../middlewares/auth.js";
import { uploadImages } from "../middlewares/upload.js";

/* Function imports */

const userRouter = Router();

userRouter.route('/').get((req, res)=>{
    res.json({succes:true, data:'Backend is working fine.🚀'});
})

userRouter.route('/register').post(
    (req, res, next)=>{
        req.uploadPath = '/assets/uploads/profiles'
        req.fileType = 'image'
        next()
    },
    uploadImages.single('profile_image'),
    registerUser
)
userRouter.route('/verify').post(verifyUser)
userRouter.route('/login').post(loginUser)
userRouter.route('/checkLogin').post(checkLogin)
userRouter.route('/logout').post(isAuthenticated, logoutUser)
userRouter.route('/updateProfile').post(isAuthenticated, updateUserProfile)
userRouter.route('/updatePassword').post(isAuthenticated, updateUserPassword)
userRouter.route('/forgotPassword').post(forgotPassword)

export { userRouter }
