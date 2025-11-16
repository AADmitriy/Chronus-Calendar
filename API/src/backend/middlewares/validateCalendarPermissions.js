import {err_resp} from "../controllers/authController.js";
import {Calendar} from "../models/calendarModel.js";


export async function validateCalendarPermissions(req, res, next) {
    const id = req.params?.calendar_id || req.body?.calendar_id;
    let calendar = null
    try {
        calendar = await Calendar.findById(id);
    } catch (e) {
        return res.status(404).send(err_resp("calendar not found"));
    }
    if (!calendar) {
        return res.status(404).send(err_resp("calendar not found"));
    }
    if (req.user === calendar.owner_id) {
        req.role = 'owner'
    } else if (calendar.editors && req.user in calendar.editors) {
        if (calendar.editors[req.user]) {
            req.role = 'editor'
        } else req.role = 'reader';
    } else {
        return res.status(404).send(err_resp("not found"));
    }
    req.calendar = calendar;
    next();
}