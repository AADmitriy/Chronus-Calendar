import {err_resp} from "../controllers/authController.js";
import {validate} from "./validateLogin.js";

export const validPass = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z0-9!@#$%^&*()_\-+=<>?{}\[\]~.,;:]{8,16}$/;
// 1-8 sym. Required at least 1 Upper,  1 lowercase 1 number.'
// ' Allowed symbols ! @ # $ % ^ & * ( ) _ - + = < > ? { } [ ] ~ . , ; :

export function validatePassword(req, res, next) {
    if (!(req.body.password && validate(req.body.password, validPass))) {
        return res.status(400).json(err_resp('Invalid password'));
    }
    next();
}