import {Router} from "express";
import {AuthController} from "../controllers/authController.js";
import {validateLogin} from "../middlewares/validateLogin.js";
import {validateEmail} from "../middlewares/validateEmail.js";
import {validatePassword} from "../middlewares/validatePassword.js";
import {validateUsername} from "../middlewares/validateUsername.js";
import {validateConfirmation} from "../middlewares/validateConfirmation.js";
import {validateSignIn} from "../middlewares/validateSignIn.js";
import {validateToken} from "../middlewares/validateToken.js";
import {checkInvite} from "../middlewares/validateInvite.js";
import {Calendar} from "../models/calendarModel.js";
import {CalendarController} from "../controllers/calendarController.js";

const router = Router();

router.post("/register",
    validateLogin,
    validateEmail,
    validatePassword,
    validateConfirmation,
    validateUsername,
    AuthController.register);
router.post("/register/confirm", AuthController.reg_confirm);
router.post("/login",
    validateSignIn,
    AuthController.login);
router.get("/refresh", AuthController.refresh)
router.post("/logout", AuthController.logout);
router.post("/password-reset",
    validateEmail,
    AuthController.password_reset);
router.post("/password-reset/confirm",
    validatePassword,
    AuthController.confirmReset);
router.get("/check-login",
    validateLogin,
    AuthController.check_login);
router.get("/check-email",
    validateEmail,
    AuthController.check_email);

router.get("/refresh/invite/:invite_token",
    checkInvite,
    CalendarController.acceptInvite
    )

router.get("/refresh/remove/:invite_token",
    checkInvite,
    CalendarController.acceptExclusion
)

export default router;