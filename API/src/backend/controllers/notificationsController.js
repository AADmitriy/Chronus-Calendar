import {Event} from "../models/eventModel.js";
import {Calendar} from "../models/calendarModel.js";
import {User} from "../models/userModel.js";
import {EmailModel} from "../models/emailModel.js";


export class NotificationController {

    static async sendNotification() {
        const events = await Event.getEventsNotify()
        for (const event of events) {
            const calendar = await Calendar.findById(event.calendar_id)
            let cal_user_ids = []
            if (calendar.editors)
                cal_user_ids = Object.keys(calendar.editors)
            cal_user_ids.push(calendar.owner_id)
            const users = await User.findAllArray('_id', cal_user_ids)
            for (const recipient of users) {
                const email = new EmailModel(recipient.full_name, recipient.email);
                email.sendTimeNotification(calendar.name, event.title, event.description)
            }
            await Event.setNotified(event._id)
        }
    }
}