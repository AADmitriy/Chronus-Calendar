import {TokenController} from "./tokenController.js";
import {User} from "../models/userModel.js";
import {err_resp, saltRounds} from "./authController.js";
import bcrypt from "bcrypt";
import {Calendar} from "../models/calendarModel.js";
//
//
//
// import multer from 'multer';
// import path from 'path';
// import {fileURLToPath} from "url";
// import * as fs from "node:fs";
// import {Post} from "../models/postModel.js";
//
//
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
        // const user_id = parseInt(req.params.user_id);

        try {
            const user = await User.findById(req.params.user_id);
            if (!user) {
                return res.status(404).json(err_resp("User not found"));
            }
            const {_id, full_name, email, avatar} = user;
            return res.status(200).json({success: true, user: {_id, full_name, email, avatar}});
        } catch (error) {
            console.error(error);
            return res.status(400).json(err_resp(error.message));
        }

    };

//
//
//     static async create_user(req, res) {
//         const token = TokenController.checkAccess(req.headers);
//         if (!token.success || !(token.payload.role === "admin")) {
//             return res.status(403).json(err_resp("Access denied"));
//         }
//         const body = req.body;
//         if (!(body.login && validate(body.login, validLogin))) {
//             return res.status(400).json(err_resp('Invalid login. Use A-z, 0-9,  _-, 6-64 Symbols'));
//         }
//         if (!(body.email && validate(body["email"], validEmail))) {
//             return res.status(400).json(err_resp('Invalid Email'));
//         }
//
//         if (body["full_name"] && !validate(body.password, validFullName)) {
//             return res.status(400).json(err_resp('Invalid full name. Use letters, numbers, spaces,' +
//                 ' hyphens, or apostrophes. One or more words allowed. ' +
//                 'Name cannot consist of only digits or only symbols'));
//         }
//
//         if (!(body.password && validate(body.password, validPass))) {
//             return res.status(400).json(err_resp('Invalid Password. 1-8 sym. Required at least 1 Upper,  1 lowercase 1 number.' +
//                 ' Allowed symbols ! @ # $ % ^ & * ( ) _ - + = < > ? { } [ ] ~ . , ; :'));
//         }
//         if (body["confirmation"] !== body.password) {
//             return res.status(400).json(err_resp('confirmation error'));
//         }
//
//         body.password = await bcrypt.hash(body.password, saltRounds);
//         let user = new User(body);
//         try {
//             user = await user.create();
//             delete user["confirmation"]
//             delete user["password"];
//             return res.status(200).json({success: true, user: user});
//         } catch (error) {
//             console.error(error);
//             return res.status(400).json(err_resp(error.message));
//         }
//
//     };
//
//
    static async update_user(req, res) {
        const id = req.user


        try {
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

//
//
//
//
//     static __filename = fileURLToPath(import.meta.url);
//     static __dirname = path.dirname(UserController.__filename);
//     static uploadDir = path.join(UserController.__dirname, '../upload');
//
//     static storage = multer.diskStorage({
//         destination: this.uploadDir,
//         filename: (req, file, cb) => {
//             const uniqueName = req.id + "_ava" + path.extname(file.originalname);
//             req["file_name"] = uniqueName;
//             cb(null, uniqueName);
//         }
//     });
//
//
//     static async  set_avatar(req, res) {
//
//         const token = TokenController.checkAccess(req.headers);
//
//         if (!token.success) {
//             return res.status(403).json(err_resp('Access denied'));
//         }
//         req["id"] = token.payload.id
//
//         const upload = multer({storage: UserController.storage})
//         upload.single('file')(req, res, async (err) => {
//             if (err) {
//                 return res.status(500).json({error: err.message});
//             }
//             if (!req.file) {
//                 return res.status(400).json({error: 'No file uploaded'});
//             }
//             const user = new User({"profile_picture": req.file_name});
//             try {
//                 const result = await user.update(req.id);
//                 return res.json({success: true, filename: req.file_name, result: result});
//
//             } catch (error) {
//                 console.error(error);
//                 return res.status(400).json(err_resp(error.message));
//             }
//         });
//
//
//     }
//
//
//     static async delete_user(req, res) {
//         const user_id = parseInt(req.params.user_id)
//         const token = TokenController.checkAccess(req.headers);
//         if (token.success && (token.payload.role === "admin" || token.payload.id === user_id)) {
//             try {
//                 const ava = await User.findById(user_id, ["profile_picture"]);
//                 const result = await User.delete(user_id);
//
//                 if (ava["profile_picture"]){
//                     fs.unlink(path.join(UserController.uploadDir, ava["profile_picture"]), (err) => {
//                         result["avatar_delete"] = !err;
//                     });
//                 }
//                 res.status(200).json(result);
//             } catch (error) {
//                 console.error(error);
//                 return res.status(400).json(err_resp(error.message));
//             }
//         }
//         else
//         {
//             return res.status(403).json(err_resp('Access denied'));
//         }
//     }
//
//
//
}

