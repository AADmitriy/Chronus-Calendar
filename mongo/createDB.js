import { MongoClient } from 'mongodb';
import config from './config.json' with { type: 'json' };

async function createDB() {
    const client = new MongoClient(config.url);
    try {
        await client.connect();
        await client.db(config.dbName);
        console.log(`Database "${config.dbName}" is ready`);
    } finally {
        await client.close();
    }
}

createDB().catch(console.error);