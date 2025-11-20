import {err_resp} from "../controllers/authController.js";


export function validateConfirmation(req, res, next) {

    if (req.body["confirmation"] !== req.body.password) {
        return res.status(400).json(err_resp('confirmation error'));
    }
    delete req.body["confirmation"]
    next();
}