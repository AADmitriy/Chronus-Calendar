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

    invitation(sender, calendarName, role, confirm_url) {
        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "Invitation to join the calendar",
            text: `Dear user ${this.user_name}!\nUser ${sender} invites you to join the calendar "${calendarName}" as` +
                ` the ${role}.\nUse this link to confirm adding a new calendar \n` + confirm_url +
                '\nJust ignore this letter if you dont want to.' +
                '\nIgnore this letter if you are a user of this calendar and your role has been changed.'

        }
    };

    exclusion(sender, calendarName, confirm_url) {
        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "Exclusion from the calendar users list",
            text: `Dear user ${this.user_name}!\nUser ${sender} removed` +
                `you from the participants list of the calendar "${calendarName}"` +
                `\nUse this link to remove this calendar from your list \n` + confirm_url
        }
    };


    createNotification(sender, calendarName, text = " NEED ATTRIBUTE NAME ") {

        return {
            from: this.__my_mail,
            to: this.recipient_mail,
            subject: "New Notification",
            text: `Dear user ${this.user_name}!\nUser ${sender} added new Notification "${text}" ` +
                `to the calendar "${calendarName}"`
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
                // return console.error(error);
                console.error(error);
            }
        });
    }

    async sendEmailConfirm() {
        await this.__send(this.mailConfirm())
    }

    async sendPassConfirm() {
        await this.__send(this.passwordConfirm())
    }

    async sendExclusion(sender, calendarName, confirm_url) {
        await this.__send(this.exclusion(sender, calendarName, confirm_url))
    }

    async sendInvitation(sender, calendarName, role, confirm_url) {
        await this.__send(this.invitation(sender, calendarName, role, confirm_url))
    }

    async sendCreateNotification(sender, calendarName, text) {
        await this.__send(this.createNotification(sender, calendarName, text))
    }

    async sendUpdateNotification(sender, calendarName, text) {
        await this.__send(this.updateNotification(sender, calendarName, text))
    }


    async sendDeleteNotification(sender, calendarName, text) {
        await this.__send(this.deleteNotification(sender, calendarName, text))
    }
}

