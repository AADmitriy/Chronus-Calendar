import {TokenController} from "../controllers/tokenController.js";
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
            console.error(error);
            req.recepient = null;
        }
    }
    if (!req.params.invite_token){
        req.invite_payload = null
    }else{
        try{
            const invite_token = decodeURIComponent(req.params.invite_token);
            req.invite_payload = jwt.verify(invite_token, TokenController.TOKEN_KEY)
        } catch (error){
            console.error(error);
            req.invite_payload = null
        }
    }
    next();
}