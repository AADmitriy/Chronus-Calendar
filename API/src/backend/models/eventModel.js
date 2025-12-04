import {Model} from "./model.js";


export class Event extends Model {
    static collection = "events";

    constructor(objAttrs = {}) {
        super(objAttrs);
    }

    async create() {
        const collection = await this.constructor._set_collection();
        this.begin = new Date(this.begin);
        this.end = new Date(this.end);
        await collection.insertOne(this);
        return this;
    }

    async update(id) {
        const collection = await this.constructor._set_collection();
        const {_id, ...vals} = this;
        if (vals.begin){
            vals.begin = new Date(vals.begin);
        }
        if (vals.end){
            vals.end = new Date(vals.end);
        }
        return await collection.updateOne({_id: id}, {$set: vals});
    }

    static async getEventsNotify() {
        const now = new Date();
        const in20 = new Date(Date.now() + 20 * 60 * 1000);
        const collection = await this._set_collection();
        return await collection.find({
                type: {$in: ["reminder", "arrangement"]},
                notified: false,
                begin: {$gte: now, $lte: in20}
            },
        ).toArray();
    }


    static async setNotified(id) {
        const collection = await this._set_collection();
        return await collection.updateOne(
            { _id: id },
            { $set: { notified: true } }
        );
    }

}