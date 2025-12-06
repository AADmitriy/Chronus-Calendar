import {User} from "../models/userModel.js";
import {err_resp, saltRounds} from "./authController.js";
import bcrypt from "bcrypt";
import {validPass} from "../middlewares/validatePassword.js";
import {validate} from "../middlewares/validateLogin.js";

import multer from 'multer';
import path from 'path';
import {fileURLToPath} from "url";

export class UserController {

    static async calendarUsers(req, res) {
        const {role, calendar} = req;
        const response = {
            success: true,
            role,
            calendar_id: calendar._id,
            users: [],
        }
        const userIds = Object.keys(calendar.editors || {});
        let users = null;
        try {
            users = await User.findAllArray('_id', userIds)
            for (let user of users) {
                const {_id, email, full_name} = user;
                const approved = Boolean(user.external && user.external.includes(calendar._id))

                user = {
                    _id,
                    email,
                    full_name: full_name || 'No name',
                    approved,
                    role: (calendar.editors[user._id] ? "editor" : "reader")
                };
                response.users.push(user);
            }
            const owner = await User.findById(calendar.owner_id);
            const {_id, email, full_name} = owner;
            response.users.push({
                _id,
                email,
                full_name: full_name || 'No name',
                approved: true,
                role: "owner"
            });
            return res.status(200).json(response);
        } catch (error) {
            console.error(error);
            return res.status(400).send(err_resp(error));
        }
    };


    static async get_all_users(req, res) {
        if (!req.query?.mail) {
            return res.status(400).json(err_resp("mail parameter at least 1 characters long"));
        }
        try {
            const users = await User.searchUsers(req.query.mail, req.user);
            return res.status(200).json({success: true, users: users});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }
    };


    static async user_by_id(req, res) {

        try {
            const user = await User.findById(req.params.user_id);
            if (!user) {
                return res.status(404).json(err_resp("User not found"));
            }
            const {_id, full_name, email, avatar, login} = user;
            return res.status(200).json({success: true, user: {_id, full_name, email, avatar, login}});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }

    };


    static async update_user(req, res) {
        const id = req.user

        try {
            // Handle password update with hashing and validation
            if (req.body.password) {
                // Validate password format
                if (!(req.body.password && validate(req.body.password, validPass))) {
                    return res.status(400).json(err_resp('Invalid password'));
                }
                
                // Validate password confirmation
                if (req.body.confirmation !== req.body.password) {
                    return res.status(400).json(err_resp('confirmation error'));
                }
                
                // Remove confirmation from body (it's not a user field)
                delete req.body.confirmation;
                
                // Hash the password before saving
                const pass_hash = await bcrypt.hash(req.body.password, saltRounds);
                req.body.password = pass_hash;
            }
            
            let newUser = new User(req.body);
            const result = await newUser.update(id);
            if (result?.modifiedCount === 0) {
                return res.status(200).json({success: true, updated_fields: 0});
            }
            return res.status(200).json({success: true, updated_fields: newUser});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }


    }


    static __filename = fileURLToPath(import.meta.url);
    static __dirname = path.dirname(UserController.__filename);
    static uploadDir = path.join(UserController.__dirname, '../upload');

    static storage = multer.diskStorage({
        destination: this.uploadDir,
        filename: (req, file, cb) => {
            const uniqueName = req.id + "_ava" + path.extname(file.originalname);
            req["file_name"] = uniqueName;
            cb(null, uniqueName);
        }
    });


    static async set_avatar(req, res) {
        console.log("req.user ", req.user);

        req["id"] = req.user
        try {
            const upload = multer({storage: UserController.storage})
            upload.single('file')(req, res, async (err) => {
                if (err) {
                    return res.status(500).json({error: err.message});
                }
                if (!req.file) {
                    return res.status(400).json({error: 'No file uploaded'});
                }
                const user = new User({"avatar": req.file_name});

                const result = await user.update(req.id);
                return res.json({success: true, filename: req.file_name, result: result});
            });
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }

    }


}

