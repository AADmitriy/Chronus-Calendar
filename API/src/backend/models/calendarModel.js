import {Model} from "./model.js";


export class Calendar extends Model{
    static collection = "calendars";
    constructor(objAttrs = {}) {
        super(objAttrs);
    }
}