import {Router} from "express";
import {AuthController} from "../controllers/authController.js";
import {validateLogin} from "../middlewares/validateLogin.js";
import {validateEmail} from "../middlewares/validateEmail.js";
import {validatePassword} from "../middlewares/validatePassword.js";
import {validateUsername} from "../middlewares/validateUsername.js";
import {validateConfirmation} from "../middlewares/validateConfirmation.js";
import {validateSignIn} from "../middlewares/validateSignIn.js";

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
// router.post("/logout", AuthController.logout);
router.get("/refresh", AuthController.refresh);
router.post("/logout", AuthController.logout);
// router.post("/password-reset", AuthController.password_reset);
// router.post("/password-reset/confirm", AuthController.confirmReset);
router.get("/check-login",
    validateLogin,
    AuthController.check_login);
router.get("/check-email",
    validateEmail,
    AuthController.check_email);

export default router;