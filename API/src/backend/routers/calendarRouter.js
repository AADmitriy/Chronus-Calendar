import {Router} from "express";
import {validateLogin} from "../middlewares/validateLogin.js";
import {validateEmail} from "../middlewares/validateEmail.js";
import {validatePassword} from "../middlewares/validatePassword.js";
import {validateConfirmation} from "../middlewares/validateConfirmation.js";
import {validateUsername} from "../middlewares/validateUsername.js";
import {AuthController} from "../controllers/authController.js";
import {validateSignIn} from "../middlewares/validateSignIn.js";
import {CalendarController} from "../controllers/calendarController.js";
import {validateToken} from "../middlewares/validateToken.js";
import {validateCalendarPermissions} from "../middlewares/validateCalendarPermissions.js";

const router = Router();

router.post("/",
    validateToken,
    CalendarController.create);
router.patch("/:calendar_id",
    validateToken,
    validateCalendarPermissions,
    CalendarController.update)
router.get("/:calendar_id/calendar",
    validateToken,
    validateCalendarPermissions,
    CalendarController.get_by_id)
router.get("/user",
    validateToken,
    CalendarController.get_calendar_list)



export default router;