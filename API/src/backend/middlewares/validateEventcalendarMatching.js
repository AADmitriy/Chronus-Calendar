import {Event} from "../models/eventModel.js";
import {err_resp} from "../controllers/authController.js";


export async function validateEventCalendarMatching(req, res, next) {
    const cal_id = req.params.calendar_id;
    const event_id = req.params.event_id;
    let event = null
    try {
        event = await Event.findById(event_id);
        req.event = event;
    } catch (e) {
        return res.status(404).send(err_resp("event not found"));
    }
    if (!event || event.calendar_id !== cal_id) {
        return res.status(404).send(err_resp("event not found"));
    }
    next();
}