import {validate} from "./validateLogin.js";
import {err_resp} from "../controllers/authController.js";

export const validEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function validateEmail(req, res, next) {

    if(!(req.query["email"] || req.body.email)){
        return res.status(400).json(err_resp('need email'));
    }
    if (req.query["email"]) {
        if (!validate(req.query.email, validEmail)){
            return res.status(400).json(err_resp('Invalid email'));
        }
    }
    if(req.body.email)
        if (!validate(req.body.email, validEmail)) {
            return res.status(400).json(err_resp('Invalid email'));
    }
    next();
}