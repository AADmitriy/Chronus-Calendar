import {Model} from "./model.js";


export class Event extends Model{
    static collection = "events";
    constructor(objAttrs = {}) {
        super(objAttrs);
    }

}