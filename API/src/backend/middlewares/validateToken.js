import {err_resp} from "../controllers/authController.js";
import {TokenController} from "../controllers/tokenController.js";


export function validateToken(req, res, next) {

    const token = TokenController.checkAccess(req.headers);
    if (!token.success) {
        return res.status(403).send(err_resp("Access denied"));
    }
    req.user = token?.payload?._id
    req.main_calendar = token?.payload?.main_calendar
    next();
}