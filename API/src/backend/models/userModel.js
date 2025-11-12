import {Model} from "./model.js";


export class User extends Model {
    static collection = "users";
    // static attributes = ["id", "role", "password", "login", "email", "full_name", "rating", "profile_picture"];
    static required_attributes = ["login", "email", "password"];
    static updated_attributes = ["full_name", "login", "role", "email", "password", "profile_picture"];


    constructor(objAttrs = {}) {
        super(objAttrs);
    }
}





