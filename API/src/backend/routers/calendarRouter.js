import {Router} from "express";
import {CalendarController} from "../controllers/calendarController.js";
import {validateToken} from "../middlewares/validateToken.js";
import {validateCalendarPermissions} from "../middlewares/validateCalendarPermissions.js";
import {validateEventCalendarMatching} from "../middlewares/validateEventcalendarMatching.js";
import {addNotifiedField} from "../middlewares/addNotified.js";
import {inviteOutside} from "../middlewares/inviteOutside.js";
import {inviteOutsideUpdate} from "../middlewares/inviteOutsideUpdate.js";

const router = Router();

// create calendar
router.post("/",
    validateToken,
    CalendarController.create);
// update clendar
router.patch("/:calendar_id",
    validateToken,
    validateCalendarPermissions,
    CalendarController.update)

router.get("/:calendar_id/calendar",
    validateToken,
    validateCalendarPermissions,
    CalendarController.get_by_id)
router.get("/user",
    validateToken,
    CalendarController.get_calendar_list)

// create event
router.post("/:calendar_id/event",
    validateToken,
    validateCalendarPermissions,
    addNotifiedField,
    inviteOutside,
    CalendarController.add_event);

router.get("/:calendar_id/event",
    validateToken,
    validateCalendarPermissions,
    CalendarController.get_events);
    
// Leave route must come BEFORE /:event_id route to avoid route matching conflict
router.delete("/:calendar_id/leave",
    validateToken,
    validateCalendarPermissions,
    CalendarController.leave)

router.patch("/:calendar_id/:event_id",
    validateToken,
    validateCalendarPermissions,
    validateEventCalendarMatching,
    addNotifiedField,
    inviteOutsideUpdate,
    CalendarController.update_event)

router.delete("/:calendar_id/:event_id",
    validateToken,
    validateCalendarPermissions,
    validateEventCalendarMatching,
    CalendarController.delete_event)

router.delete("/:calendar_id",
    validateToken,
    validateCalendarPermissions,
    CalendarController.delete)

router.put("/share",
    validateToken,
    validateCalendarPermissions,
    CalendarController.share_calendar)

router.put("/unshare",
    validateToken,
    validateCalendarPermissions,
    CalendarController.unshare_calendar)



export default router;