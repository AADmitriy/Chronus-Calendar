import {err_resp} from "../controllers/authController.js";
import {validate, validLogin} from "./validateLogin.js";
import {validEmail} from "./validateEmail.js";
import {validPass} from "./validatePassword.js";




export function validateSignIn(req, res, next) {
    if (req.body.login) {
        if (validate(req.body.login, validLogin)) {
            req.body.searchField = 'login'
        } else if (validate(req.body.login, validEmail)) {
            req.body.searchField = 'email'
        } else {
            return res.status(400).json(err_resp('Invalid login or password'));
        }
    } else {
        return res.status(400).json(err_resp('Invalid login or password'));
    }
    if (!(req.body.password && validate(req.body.password, validPass))) {
        return res.status(400).json(err_resp('Invalid login or password'));
    }
    next();
}

