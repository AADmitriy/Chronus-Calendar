import {Model} from "./model.js";


export class User extends Model {
    static collection = "users";
    // static attributes = ["id", "role", "password", "login", "email", "full_name", "rating", "profile_picture"];
    static required_attributes = ["login", "email", "password"];
    static updated_attributes = ["full_name", "login", "role", "email", "password", "profile_picture"];


    constructor(objAttrs = {}) {
        super(objAttrs);
    }

    static async searchUsers(search_word, searcher_id) {
        const collection = await this._set_collection();
        return await collection.find({
                // $or: [
                //     {full_name: {$regex: search_word, $options: "i"}},
                //     {email: {$regex: search_word, $options: "i"}}
                // ]
                _id: {$ne:searcher_id},
                email: {$regex: search_word, $options: "i"}
            },
            {
                projection: {
                    _id: 1,
                    full_name: 1,
                    email: 1,
                    avatar: 1,
                }
            }
        ).limit(5)
            .toArray();
    }

    static async addExternal(userId, calendarId) {
        const collection = await this._set_collection();
        return await collection.updateOne(
            { _id: userId},
            { $push: { external: calendarId } },
        )
    }

    static async removeExternal(userId, calendarId) {
        const collection = await this._set_collection();
        return await collection.updateOne(
            { _id: userId},
            { $pull: { external: calendarId } },
        )
    }


}





