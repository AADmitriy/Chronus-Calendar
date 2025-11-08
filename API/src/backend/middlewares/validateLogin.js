import {err_resp} from "../controllers/authController.js";

export function validate(val, regexp) {
    return typeof val === "string" && regexp.test(val);
}
export const validLogin = /^(?! )(?!.* {2})[-A-Za-z0-9_ ]{6,64}(?<! )$/;
// Use A-z, 0-9,  _-, 6-64 Symbols

// export function validateLogin(req, res, next) {
//     if (!(req.body.login && validate(req.body.login, validLogin))) {
//         return res.status(400).json(err_resp('Invalid login'));
//     }
//     next();
// }


export function validateLogin(req, res, next) {

    if(!(req.query["login"] || req.body.login)){
        return res.status(400).json(err_resp('need login'));
    }
    if (req.query["login"]) {
        if (!validate(req.query.login, validLogin)){
            return res.status(400).json(err_resp('Invalid login'));
        }
    }
    if(req.body.login)
        if (!validate(req.body.login, validLogin)) {
            return res.status(400).json(err_resp('Invalid login'));
        }
    next();
}