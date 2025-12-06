import {User} from "../models/userModel.js";
import {EmailModel} from "../models/emailModel.js";


export async function inviteOutside(req, res, next) {
    const body = req.body
    if (body.type !== 'arrangement' || body.guests_list == null || body.guests_list?.length === 0) {
        return next()
    }
    const outsiders = req.body.guests_list
    console.log(outsiders)

    const recipients = await User.findAllArray("_id", outsiders);
    console.log(recipients)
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