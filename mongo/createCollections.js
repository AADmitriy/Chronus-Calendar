// createCollection.js
import { MongoClient } from 'mongodb';
import config from './config.json' with { type: 'json' };

async function createCollection() {
    const client = new MongoClient(config.url);
    try {
        await client.connect();
        const db = client.db(config.dbName);

        // Удаляем коллекцию, если существует
        const collections = await db.listCollections({ name: 'users' }).toArray();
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
        await db.collection('users').createIndex({ login: 1, email: 1 }, { unique: true });




        console.log('Collection "users" created');
    } finally {
        await client.close();
    }
}

createCollection().catch(console.error);

