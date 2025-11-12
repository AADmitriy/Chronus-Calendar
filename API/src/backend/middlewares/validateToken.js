import {err_resp} from "../controllers/authController.js";
import {validate, validLogin} from "./validateLogin.js";
import {TokenController} from "../controllers/tokenController.js";


export function validateToken(req, res, next) {

    const token = TokenController.checkAccess(req.headers);
    if (!token.success) {
        return res.status(403).send(err_resp("Access denied"));
    }
    req.user = token?.payload?._id
    next();
}