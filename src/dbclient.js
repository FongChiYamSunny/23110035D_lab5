import { MongoClient, ServerApiVersion } from 'mongodb';
import config from './config.js';

const connect_uri = config.CONNECTION_STR;

const client = new MongoClient(connect_uri, {
    connectTimeoutMS: 2000,
    serverSelectionTimeoutMS: 2000,
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
});

async function connect() {
    try {
        // Get time
        const hktTime = new Date().toLocaleString('en-HK', {
            timeZone: 'Asia/Hong_Kong',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
        // Establish connection
        await client.connect();

        // Test connection
        await client.db('lab5db').command({ ping: 1 });
        console.log(hktTime);
        console.log('Successfully connected to the database!');
    } catch (err) {
        console.error('Unable to establish connection to the database!');
        // Optional: log detail for debugging
        console.error(err?.message || err);
        process.exit(1);
    }
}

// Run connection on module load
connect().catch(console.dir);

export default client;