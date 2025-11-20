
import {connectDB} from './db_connection.js';
import {ObjectId} from "mongodb";


export class Model {
    /**
     * Parent class and basic methods for db collections models (CRUD)
     * @type {null}
     */

    static collection = null;
    static attributes = [];
    static required_attributes = [];
    static updated_attributes = [];
    static db;

    constructor(objAttrs = {}) {
        for (const key of Object.keys(objAttrs)) {
            this[key] = objAttrs[key];
        }
        if (!this._id) {
            this._id = new ObjectId().toString();
        }
        if (!this.constructor.db) {
            this.constructor.db = connectDB(); // промис подключения один раз на класс
        }
    }

    static async _set_collection() {
        if (!this.db) {
            this.db = connectDB();
        }
        const db = await this.db;
        return db.collection(this.collection);
    }


    async create() {
        const collection = await this.constructor._set_collection();
        await collection.insertOne(this);
        return this;
    }


    static async findByUnique(field, val) {
        const collection = await this._set_collection();
        return collection.findOne({[field]: val});
    }

    static async findById(id) {
        const collection = await this._set_collection();
            return await collection.findOne({_id: id});
    }



    static async findAll(field, val) {
        const collection = await this._set_collection();
        return collection.find({[field]: val}).toArray();
    }


    static async findAllArray(field, valArr) {
        const collection = await this._set_collection();
        return await collection
            .find({[field]: {$in: valArr}})
            .toArray();
    }


    async update(id) {
        const collection = await this.constructor._set_collection();
        const {_id, ...vals} = this;
        return await collection.updateOne({_id: id}, {$set: vals});
    }

    static async deleteById(id) {
        const collection = await this._set_collection();
        return await collection.deleteMany({_id: id});
    }

    static async deleteByAttr(field, val) {
        const collection = await this._set_collection();
        return await collection.deleteMany({[field]: val});
    }



}