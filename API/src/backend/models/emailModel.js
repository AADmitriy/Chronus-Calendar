import nodemailer from 'nodemailer';
import config from './mailconfig.json' with {type: 'json'};


export class EmailModel {
    __my_mail = config.mail_login
    __my_mail_pass = config.mail_password;

    constructor(user_name, recipient_mail, code = null) {
        this.user_name = user_name;
        this.recipient_mail = recipient_mail;
        this.code = code;
    }

    mailConfirm() {
        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "Email confirmation code",
            text: `Dear new user ${this.user_name}!\nUse this code to confirm your email at the registration page \n` +
                'Code:  ' + this.code + " \nDon't share this code!"
        }
    };

    // invitation(sender, calendarName, role, confirm_url) {
    //     return {
    //         from: this.__my_mail,
    //         to: this.recipient_mail,
    //         subject: "Invitation to join the calendar",
    //         text: `Dear user ${this.user_name}!\nUser ${sender} invites you to join the calendar "${calendarName}" as` +
    //             ` the ${role}.\nUse this link to confirm adding a new calendar \n` + confirm_url +
    //             '\nJust ignore this letter if you dont want to.' +
    //             '\nIgnore this letter if you are a user of this calendar and your role has been changed.'
    //
    //     }
    // };

    invitation(sender, calendarName, role, confirm_url) {
        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "Invitation to join the calendar",
            html: `
            <p>Dear user ${this.user_name}!</p>
            <p>
                User <b>${sender}</b> invites you to join the calendar
                "<b>${calendarName}</b>" as the <b>${role}</b>.
            </p>

            <p>
                <a href="${confirm_url}"
                   style="
                       display:inline-block;
                       padding:12px 20px;
                       background:#4a90e2;
                       color:white;
                       text-decoration:none;
                       border-radius:6px;
                       font-weight:bold;
                   ">
                   Confirm invitation
                </a>
            </p>
            
        <p>Or copy and paste this link into your browser:</p>
        <p><code>${confirm_url}</code></p>

            <p>Just ignore this letter if you don't want to join.</p>
        `
        };
    }





    // exclusion(sender, calendarName, confirm_url) {
    //     return {
    //         from: this.__my_mail,
    //         to: this.recipient_mail,
    //         subject: "Exclusion from the calendar users list",
    //         text: `Dear user ${this.user_name}!\nUser ${sender} removed` +
    //             `you from the participants list of the calendar "${calendarName}"` +
    //             `\nUse this link to remove this calendar from your list \n` + confirm_url
    //     }
    // };

    exclusion(sender, calendarName) {
        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "Exclusion from the calendar users list",
            html: `
            <p>Dear user ${this.user_name}!</p>
            <p>User <b>${sender}</b> removed you from the calendar "<b>${calendarName}</b>".</p>

        `
        };
    }


    createNotification(sender, calendarName, text = " NEED ATTRIBUTE NAME ") {

        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "New Notification",
            text: `Dear user ${this.user_name}!\nUser ${sender} added new Event "${text}" ` +
                `to the calendar "${calendarName}"`
        }

    }


    // createMeeting(sender, event_obj) {
    //
    //     return {
    //         from: this.__my_mail,
    //         to: this.recipient_mail,
    //         subject: "New Invitation",
    //         text: `Dear user ${this.user_name}!\nUser ${sender} invite you on the meeting "${event_obj.title}" ` +
    //             `\nat ${event_obj.begin}` +
    //             `\nDescription: ${event_obj.description}` +
    //             `\nMeeting room:"${event_obj.link || "offline"}"`
    //     }
    //
    // }


    createMeeting(sender, event_obj) {

        const at = new Date(event_obj.begin).toLocaleString('en-GB', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            timeZoneName: 'short'   // покажет GMT+02 и т.п.
        });

        // Room
        const room = event_obj.link
            ? `Meeting room: <a href="${event_obj.link}" target="_blank">${event_obj.link}</a>`
            : `Meeting room: offline`;

        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "New Invitation",
            html: `
            <p>Dear user <b>${this.user_name}</b>!</p>
            <p>User <b>${sender}</b> invites you to the meeting "<b>${event_obj.title}</b>".</p>
            <p><b>At:</b> ${at}</p>
            <p><b>Description:</b> ${event_obj.description}</p>
            <p>${room}</p>
        `
        };
    }


    createTimeNotification(calendarName, event_name,  event_text ) {

        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: `Reminding about event "${event_name}"`,
            text: `Dear user ${this.user_name}!\nRemind you have an event "${event_text}" in 15 minutes ` +
                `in the calendar "${calendarName}"`
        }

    }



    updateNotification(sender, calendarName, text = " NEED ATTRIBUTE NAME ") {
        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "New Notification",
            text: `Dear user ${this.user_name}!\nUser ${sender} updated Notification "${text}" ` +
                `in the calendar "${calendarName}"`
        }

    }


    deleteNotification(sender, calendarName, text = " NEED ATTRIBUTE NAME ") {

        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "New Notification",
            text: `Dear user ${this.user_name}!\nUser ${sender} deleted Notification "${text}" ` +
                `from the calendar "${calendarName}"`
        }

    }

    passwordConfirm() {
        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "Restore password confirmation code",
            text: `Dear user!\nUse this code to confirm your new password at the password restore page \n` +
                'Code:  ' + this.code + " \nDon't share this code!"
        }
    };

    async __send(mailOptions) {
        const transporter = nodemailer.createTransport({
            host: 'smtp.ukr.net',
            port: 465,
            secure: true,
            auth: {
                user: this.__my_mail,
                pass: this.__my_mail_pass
            }
        });

        await transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                return console.error(error);
                // console.error(error);
            }
        });
    }

    async sendEmailConfirm() {
        await this.__send(this.mailConfirm())
    }

    async sendPassConfirm() {
        await this.__send(this.passwordConfirm())
    }

    async sendExclusion(sender, calendarName) {
        await this.__send(this.exclusion(sender, calendarName))
    }

    async sendInvitation(sender, calendarName, role, confirm_url) {
        await this.__send(this.invitation(sender, calendarName, role, confirm_url))
    }

    async sendCreateNotification(sender, calendarName, text) {
        await this.__send(this.createNotification(sender, calendarName, text))
    }

    async sendCreateMeeting(sender, event_obj) {
        await this.__send(this.createMeeting(sender, event_obj))
    }

    async sendTimeNotification(calendarName, event_name, event_text) {
        await this.__send(this.createTimeNotification(calendarName, event_name, event_text))
    }

    async sendUpdateNotification(sender, calendarName, text) {
        await this.__send(this.updateNotification(sender, calendarName, text))
    }


    async sendDeleteNotification(sender, calendarName, text) {
        await this.__send(this.deleteNotification(sender, calendarName, text))
    }
}

