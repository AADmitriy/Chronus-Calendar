// addUser.js
import { MongoClient } from 'mongodb';
import config from './config.json' with { type: 'json' };

async function addUser() {
    const client = new MongoClient(config.url);
    try {
        await client.connect();
        const db = client.db(config.dbName);
        const users = db.collection('users');

        await users.insertOne({ 
            login: 'john_doe', 
            email: 'john@example.com', 
            password: 'hashed_password_here' 
        });
        console.log('One user added to "users"');
    } finally {
        await client.close();
    }
}

addUser().catch(console.error);
