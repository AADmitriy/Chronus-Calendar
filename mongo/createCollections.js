// createCollection.js
import { MongoClient } from 'mongodb';
import config from './config.json' with { type: 'json' };

async function createCollection() {
    const client = new MongoClient(config.url);
    try {
        await client.connect();
        const db = client.db(config.dbName);

        // Удаляем коллекцию, если существует
        let collections = await db.listCollections({ name: 'users' }).toArray();
        if (collections.length > 0) {
            await db.collection('users').drop();
            console.log('Existing collection "users" dropped');
        }

        // Создаём новую коллекцию
        // await db.createCollection('users');
        // await db.collection('users').createIndex({ login: 1, email: 1 }, { unique: true });


        await db.createCollection('users', {
            validator: {
                $jsonSchema: {
                    bsonType: 'object',
                    required: ['email', 'login', 'password'],
                    properties: {
                        email: {
                            bsonType: 'string',
                            minLength: 5,
                            maxLength: 64,
                            description: 'Email must be valid 5-64 symb and required'
                        },
                        login: {
                            bsonType: 'string',
                            minLength: 2,
                            maxLength: 32,
                            description: 'login must be 2-32 chars'
                        },
                        password: {
                            bsonType: 'string',
                            description: 'Password mus be'
                        }
                    }
                }
            }
        });
        // await db.collection('users').createIndex({ login: 1, email: 1 }, { unique: true });
        await db.collection('users').createIndex({ login: 1 }, { unique: true });
        await db.collection('users').createIndex({ email: 1 }, { unique: true });
        console.log('Collection "users" created');






        // Удаляем коллекцию, если существует
        collections = await db.listCollections({ name: 'calendars' }).toArray();
        if (collections.length > 0) {
            await db.collection('calendars').drop();
            console.log('Existing collection "calendars" dropped');
        }

        await db.createCollection('calendars', {
            validator: {
                $jsonSchema: {
                    bsonType: 'object',
                    required: ['owner_id', 'name'],
                    properties: {
                        owner_id: {
                            bsonType: 'string',
                            minLength: 24,
                            maxLength: 24,
                            description: 'user _id foreign key'
                        },
                        name: {
                            bsonType: 'string',
                            minLength: 2,
                            maxLength: 64,
                            description: 'calendar name 2-64 sym'
                        }
                        // ,
                        // events: {
                        //     bsonType: 'array',
                        //     description: 'events mus be array, events ids'
                        // }
                    }
                }
            }
        });
        await db.collection('calendars').createIndex(
            { owner_id: 1, name: 1 },
            { unique: true }
        );
        console.log('Collection "calendars" created');







        collections = await db.listCollections({ name: 'events' }).toArray();
        if (collections.length > 0) {
            await db.collection('events').drop();
            console.log('Existing collection "events" dropped');
        }

        await db.createCollection('events', {
            validator: {
                $jsonSchema: {
                    bsonType: 'object',
                    required: ['calendar_id', 'begin', 'end'],
                    properties: {
                        calendar_id: {
                            bsonType: 'string',
                            minLength: 24,
                            maxLength: 24,
                            description: 'user _id foreign key'
                        },
                        // name: {
                        //     bsonType: 'string',
                        //     minLength: 2,
                        //     maxLength: 64,
                        //     description: 'calendar name 2-64 sym'
                        // },
                        // events: {
                        //     bsonType: 'array',
                        //     description: 'events mus be array, events ids'
                        // }
                    }
                }
            }
        });
        // await db.collection('events').createIndex(
        //     { owner_id: 1, name: 1 },
        //     { unique: true }
        // );

        console.log('Collection "events" created');


    } finally {
        await client.close();
    }
}

createCollection().catch(console.error);

