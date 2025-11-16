import {Model} from "./model.js";


export class Calendar extends Model {
    static collection = "calendars";

    constructor(objAttrs = {}) {
        super(objAttrs);
    }

    static async share_calendar(calendar_id, editors_obj) {
        const collection = await this._set_collection();
        const updateObject = {};
        for (const [key, val] of Object.entries(editors_obj)) {
            updateObject[`editors.${key}`] = val;
        }
        return await collection.updateOne(
            {_id: calendar_id},
            {$set: updateObject}
        );
    }

    static async unshare_calendar(calendar_id, editors_obj) {
        const collection = await this._set_collection();
        const updateObject = {};
        for (const [key] of Object.entries(editors_obj)) {
            updateObject[`editors.${key}`] = true;
        }
        return await collection.updateOne(
            {_id: calendar_id},
            {$unset: updateObject}
        );
    }






}