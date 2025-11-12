import {err_resp} from "../controllers/authController.js";
import {validate} from "./validateLogin.js";


export const validFullName = /^(?=.*[A-Za-zА-Яа-я\u00C0-\u017F])[A-Za-zА-Яа-я0-9\u00C0-\u017F]+(?:[ \-'][A-Za-zА-Яа-я0-9\u00C0-\u017F]+)*$/;
// Use letters, numbers, spaces,'
// ' hyphens, or apostrophes. One or more words allowed. '
// 'Name cannot consist of only digits or only symbols

export function validateUsername(req, res, next) {
    if (!req.body.full_name) next()
    if (!validate(req.body.full_name, validFullName)) {
        return res.status(400).json(err_resp('Invalid full_name'));
    }
    next();
}