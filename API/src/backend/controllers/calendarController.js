import {Calendar} from "../models/calendarModel.js";
import {err_resp, success_resp} from "./authController.js";
import {User} from "../models/userModel.js";
import {Event} from "../models/eventModel.js";
import {EmailModel} from "../models/emailModel.js";
import jwt from "jsonwebtoken";
import {TokenController} from "./tokenController.js";


export class CalendarController {


    static async share_calendar(req, res) {
        if (!["owner", "editor"].includes(req.role)) {
            return res.status(401).json(err_resp("Permission denied"));
        }
        const donor = await User.findById(req.user)
        try {
            const userIds = Object.keys(req.body.editors);
            const calendar = req.calendar;
            
            // Validate: Check if any user is already in the calendar or is the owner
            const alreadyInCalendar = [];
            for (const userId of userIds) {
                // Check if user is the owner
                if (calendar.owner_id === userId) {
                    alreadyInCalendar.push(userId);
                    continue;
                }
                // Check if user is already in editors (as editor or reader)
                if (calendar.editors && userId in calendar.editors) {
                    alreadyInCalendar.push(userId);
                }
            }
            
            if (alreadyInCalendar.length > 0) {
                const users = await User.findAllArray("_id", alreadyInCalendar);
                const userNames = users.map(u => u.full_name || u.email || u.login).join(", ");
                return res.status(400).json(err_resp(`User(s) ${userNames} are already in this calendar`));
            }
            
            const result = Calendar.share_calendar(req.body.calendar_id, req.body.editors);
            const users_to_send = await User.findAllArray("_id", userIds)
            for (const user of users_to_send) {
                const payload = {
                    invited_id: user._id,
                    calendar_id: req.body.calendar_id
                }
                const inviteToken = jwt.sign(payload, TokenController.TOKEN_KEY)

                const email = new EmailModel(user.full_name || user.login, user.email);
                email.sendInvitation(donor.full_name || donor.login,
                    req.calendar.name,
                    req.body.editors[user._id] ? "editor" : "reader",
                    `http://localhost:3001/api/auth/refresh/invite/${encodeURIComponent(inviteToken)}`);
            }
            return res.status(200).json(success_resp({result: await result}));
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error));
        }
    };


    static async unshare_calendar(req, res) {
        if (!["owner", "editor"].includes(req.role)) {
            return res.status(401).json(err_resp("Permission denied"));
        }
        const donor = await User.findById(req.user)
        try {

            const result = Calendar.unshare_calendar(req.body.calendar_id, req.body.editors);
            const userIds = Object.keys(req.body.editors)
            const users_to_send = await User.findAllArray("_id", userIds)
            for (const user of users_to_send) {
                const payload = {
                    invited_id: user._id,
                    calendar_id: req.body.calendar_id
                }
                const inviteToken = jwt.sign(payload, TokenController.TOKEN_KEY)

                const email = new EmailModel(user.full_name || user.login, user.email);
                email.sendExclusion(donor.full_name || donor.login,
                    req.calendar.name,
                    `http://localhost:3001/api/auth/refresh/remove/${encodeURIComponent(inviteToken)}`);
            }
            return res.status(200).json(success_resp({result: await result}));
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error));
        }
    };


    static async acceptInvite(req, res) {
        if (req.recepient && req.invite_payload?.invited_id === req.recepient) {
            try {
                await User.addExternal(req.recepient, req.invite_payload.calendar_id);
                return res.redirect("http://localhost:5173/");

            } catch (error) {
                console.error(error);
                return res.redirect("http://localhost:5173/profile")
            }
        } else {
            return res.redirect("http://localhost:5173/profile")
        }

    }

    static async acceptExclusion(req, res) {
        if (req.recepient && req.invite_payload?.invited_id === req.recepient) {
            try {
                await User.removeExternal(req.recepient, req.invite_payload.calendar_id);
                return res.redirect("http://localhost:5173/");

            } catch (error) {
                console.error(error);
                return res.redirect("http://localhost:5173/profile")
            }
        } else {
            return res.redirect("http://localhost:5173/profile")
        }

    }


    static async delete(req, res) {
        if (req.role !== "owner") {
            return res.status(401).json(err_resp("Permission denied"));
        }
        if (req.main_calendar === req.params.calendar_id) {
            return res.status(401).json(err_resp("Main calendar can not be deleted"));
        }
        try {
            await Event.deleteByAttr("calendar_id", req.params.calendar_id);
            const result = await Calendar.deleteById(req.params.calendar_id);
            return res.status(200).json(success_resp(result));
        } catch (error) {
            return res.status(400).json(err_resp(error));
        }

    };

    static async leave(req, res) {
        // Allow users to leave a shared calendar (remove it from their external calendars)
        if (req.role === "owner") {
            return res.status(401).json(err_resp("Calendar owner cannot leave their own calendar"));
        }
        try {
            // Remove calendar from user's external array
            const userResult = await User.removeExternal(req.user, req.params.calendar_id);
            
            // Also remove user from calendar's editors object so it doesn't reappear as pending
            const calendarResult = await Calendar.unshare_calendar(
                req.params.calendar_id, 
                { [req.user]: true }
            );
            
            return res.status(200).json(success_resp({ 
                userRemoved: userResult, 
                calendarUpdated: calendarResult 
            }));
        } catch (error) {
            return res.status(400).json(err_resp(error));
        }
    };

    static async delete_event(req, res) {
        if (!["owner", "editor"].includes(req.role)) {
            return res.status(401).json(err_resp("Permission denied"));
        }
        try {
            const result = await Event.deleteById(req.params.event_id);

            const {calendar, user} = req;
            const userIds = Object.keys(calendar.editors || {});

            if (userIds.length > 0) {
                userIds.push(calendar.owner_id);
                const index = userIds.indexOf(user);
                if (index !== -1) userIds.splice(index, 1);
                const recipients = await CalendarController._getRecipientsList(userIds, calendar._id);
                if (recipients.length > 0) {
                    const author = await User.findById(user);
                    for (let recipient of recipients) {
                        const email = new EmailModel(recipient.full_name, recipient.email);
                        email.sendDeleteNotification(author.full_name || author.login,
                            req.calendar.name, JSON.stringify(req.body)
                        );
                    }
                }
            }
            return res.status(200).json(result);
        } catch (error) {
            return res.status(400).json(err_resp(error.message));
        }

    };

    static async get_events(req, res) {
        try {
            if (req.query.id) {
                const event = Event.findById(req.query.id);
                return res.status(200).json({success: true, role: req.role, calendar: await event});
            }
            const id = req.params.calendar_id;
            const allEvents = Event.findAll('calendar_id', id);
            return res.status(200).json({success: true, role: req.role, calendar: await allEvents});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }

    };


    static async add_event(req, res) {
        if (!["owner", "editor"].includes(req.role)) {
            return res.status(401).json(err_resp("Permission denied"));
        }
        try {
            const newEvent = new Event(req.body)
            newEvent.calendar_id = req.params.calendar_id;
            newEvent.author_id = req.user;
            const result = await newEvent.create()

            const {calendar, user} = req;
            const userIds = Object.keys(calendar.editors || {});

            if (userIds.length > 0) {
                userIds.push(calendar.owner_id);
                const index = userIds.indexOf(user);
                if (index !== -1) userIds.splice(index, 1);
                const recipients = await CalendarController._getRecipientsList(userIds, calendar._id);
                if (recipients.length > 0) {
                    const author = await User.findById(user);
                    for (let recipient of recipients) {
                        const email = new EmailModel(recipient.full_name, recipient.email);
                        email.sendCreateNotification(author.full_name || author.login,
                            req.calendar.name, JSON.stringify(req.body)
                            );
                    }
                }
            }
            return res.status(201).json({success: true, event: result});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }
    };


    static async _getRecipientsList(userIds, calendar_id) {
        const recipients = [];
        const users = await User.findAllArray('_id', userIds)
        for (let user of users) {
            const {_id, email, full_name} = user;
            const approved = Boolean(user.external && user.external.includes(calendar_id))
            if (approved) {
                user = {
                    _id,
                    email,
                    full_name: full_name || 'No name',
                };
                recipients.push(user);
            }
        }
        return recipients;
    }


    static async update_event(req, res) {
        if (!["owner", "editor"].includes(req.role)) {
            return res.status(401).json(err_resp("Permission denied"));
        }
        try {
            req.body._id = req.params.event_id;
            const newEvent = new Event(req.body)
            const result = await newEvent.update(req.params.event_id);
            if (result?.modifiedCount === 0) {
                return res.status(200).json({success: true, updated_fields: 0});
            }

            const {calendar, user} = req;
            const userIds = Object.keys(calendar.editors || {});

            if (userIds.length > 0) {
                userIds.push(calendar.owner_id);
                const index = userIds.indexOf(user);
                if (index !== -1) userIds.splice(index, 1);
                const recipients = await CalendarController._getRecipientsList(userIds, calendar._id);
                if (recipients.length > 0) {
                    const author = await User.findById(user);
                    for (let recipient of recipients) {
                        const email = new EmailModel(recipient.full_name, recipient.email);
                        email.sendUpdateNotification(author.full_name || author.login,
                            req.calendar.name, JSON.stringify(req.body)
                        );
                    }
                }
            }

            return res.status(200).json({success: true, updated_fields: newEvent});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }
    };


    static async create(req, res) {
        try {
            req.body.owner_id = req.user;
            req.body.events = [];
            const newCalendar = new Calendar(req.body);
            await newCalendar.create();
            return res.status(201).json({success: true, calendar: newCalendar});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }
    }

    static async update(req, res) {
        if (!["owner", "editor"].includes(req.role)) {
            return res.status(401).json(err_resp("Permission denied"));
        }
        try {
            const id = req.params.calendar_id;
            let newCalendar = new Calendar(req.body);
            const result = await newCalendar.update(id);
            if (result?.modifiedCount === 0) {
                return res.status(200).json({success: true, updated_fields: 0});
            }
            return res.status(200).json({success: true, updated_fields: newCalendar});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }
    };

    static async get_by_id(req, res) {
        try {
            const id = req.params.calendar_id;
            const newCalendar = Calendar.findById(id);
            return res.status(200).json({success: true, role: req.role, calendar: await newCalendar});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }
    }

    static async get_calendar_list(req, res) {
        try {
            const id = req.user;
            const user = await User.findById(id);
            let their = []
            
            // Get calendars from user.external array (accepted invitations)
            if (user.external) {
                their = await Calendar.findAllArray("_id", user.external);
                their = their.filter(calendar =>
                    calendar.editors && (user._id in calendar.editors)
                );
            }
            
            // Also find calendars where user is in editors but not yet in external (pending invitations)
            const collection = await Calendar._set_collection();
            const pendingCalendars = await collection.find({
                [`editors.${user._id}`]: { $exists: true },
                owner_id: { $ne: user._id } // Exclude own calendars
            }).toArray();
            
            // Filter out calendars already in 'their' array and add pending ones
            const theirIds = their.map(cal => cal._id);
            const newPending = pendingCalendars.filter(cal => !theirIds.includes(cal._id));
            their = [...their, ...newPending];
            
            const my = Calendar.findAll("owner_id", id);
            return res.status(200).json({
                success: true,
                main_calendar: user.main_calendar,
                external: their,
                internal: await my,
            });
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }
    };


}