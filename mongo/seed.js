// addUser.js
import { MongoClient } from 'mongodb';
import bcrypt from 'bcrypt';
import config from './config.json' with { type: 'json' };

const saltRounds = 5; // Same as in authController.js

async function addUser() {
    const client = new MongoClient(config.url);
    try {
        await client.connect();
        const db = client.db(config.dbName);
        const users = db.collection('users');

        // Delete existing test user if it exists
        await users.deleteOne({ login: 'john_doe' });
        console.log('Cleaned up existing test user (if any)');

        // Hash the password properly
        const plainPassword = 'Test1234'; // You can login with this password
        const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

        await users.insertOne({ 
            login: 'john_doe', 
            email: 'john@example.com', 
            password: hashedPassword 
        });
        console.log('Test user added to "users" collection');
        console.log('Login credentials:');
        console.log('  Login: john_doe (or email: john@example.com)');
        console.log('  Password: Test1234');
    } finally {
        await client.close();
    }
}

addUser().catch(console.error);
