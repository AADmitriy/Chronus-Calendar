import {TokenController} from "../controllers/tokenController.js";
import {err_resp} from "../controllers/authController.js";
import jwt from "jsonwebtoken";


export function checkInvite(req, res, next) {

    const refresh = req.cookies?.refresh_token;
    if (!refresh) {
        req.recepient = null;
    } else {
        try {
            const payload = jwt.verify(refresh, TokenController.TOKEN_KEY);
            req.recepient = payload._id;
        } catch (error) {
            console.log(error);
            req.recepient = null;
        }
    }
    if (!req.params.invite_token){
        req.invite_payload = null
    }else{
        try{
            const invite_token = decodeURIComponent(req.params.invite_token);
            const payload = jwt.verify(invite_token, TokenController.TOKEN_KEY);
            console.log(payload);
            req.invite_payload = payload
        } catch (error){
            console.log(error);
            req.invite_payload = null
        }
    }
    next();
}