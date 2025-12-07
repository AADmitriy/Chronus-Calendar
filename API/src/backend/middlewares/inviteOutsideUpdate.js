import {User} from "../models/userModel.js";
import {EmailModel} from "../models/emailModel.js";
import {Event} from "../models/eventModel.js";


export async function inviteOutsideUpdate(req, res, next) {
    const body = req.body
    const id = req.params.event_id
    if (body.guests_list == null || body.guests_list?.length === 0) {
        return next()
    }
    const outsiders = body.guests_list
    const eventOld = await Event.findById(id)
    let outsiders_new
    if (!eventOld || !eventOld.guests_list || eventOld.guests_list?.length === 0) {
        outsiders_new = outsiders
    } else {
        outsiders_new = outsiders.filter(outsider => !eventOld.guests_list.includes(outsider))
    }
    if (!body.link){
        body["link"] = eventOld.link
    }

    const recipients = await User.findAllArray("_id", outsiders_new);
    if (recipients.length > 0) {
        const author = await User.findById(req.user);
        for (let recipient of recipients) {
            const email = new EmailModel(recipient.full_name, recipient.email);
            email.sendCreateMeeting(author.full_name || author.login,
                body
            );
        }
    }

    next();
}