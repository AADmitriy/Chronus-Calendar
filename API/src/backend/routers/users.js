import { Router } from "express";
import { UserController } from "../controllers/userController.js";
import {validateToken} from "../middlewares/validateToken.js";
import {validateCalendarPermissions} from "../middlewares/validateCalendarPermissions.js";

const router = Router();
//
router.get("/",
    validateToken,
    UserController.get_all_users);
router.get("/:user_id",
    validateToken,
    UserController.user_by_id);
// router.post("/", UserController.create_user); //Admin only
// router.patch("/avatar", UserController.set_avatar)
router.patch("/",
    validateToken,
    UserController.update_user);
router.get("/calendar/:calendar_id",
    validateToken,
    validateCalendarPermissions,
    UserController.calendarUsers);
// router.delete("/:user_id", UserController.delete_user);
//
//
//
export default router;