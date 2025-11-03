import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import client from './dbclient.js';

// Resolve users.json relative to project root or this file.
// Here we resolve relative to the repo root assuming users.json is at project root.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Move two levels up if your structure differs. Adjust as needed.
const usersJsonPath = path.resolve(__dirname, '../users.json');

async function init_db() {
    try {
        // Reference to collection
        const users = client.db('lab5db').collection('users');

        // Check if collection is empty
        const count = await users.countDocuments();
        if (count > 0) {
            // Already initialized; nothing to do
            return;
        }

        // Read local users.json
        const raw = await fs.readFile(usersJsonPath, 'utf-8');
        const data = JSON.parse(raw);

        // Expect data to be an array; if it's an object with a key, adjust accordingly
        const docs = Array.isArray(data) ? data : (Array.isArray(data.users) ? data.users : []);

        if (!Array.isArray(docs) || docs.length === 0) {
            console.log('No users to add from users.json');
            return;
        }

        // Insert all users
        const result = await users.insertMany(docs);
        const insertedCount = result.insertedCount ?? Object.keys(result.insertedIds || {}).length;

        console.log(`Added #${insertedCount} users`);
    } catch (err) {
        console.error('Unable to initialize the database!');
        // Optional: print detailed error for debugging
        console.error(err?.message || err);
    }
}

// Run initialization on module load
init_db().catch(console.dir);

export const users = client.db('lab5db').collection('users');

export async function validate_user(username, password) {
    try {
        if (!username || !password) return false;

        const users = client.db('lab5db').collection('users');

        const user = await users.findOne({ username, password });

        return user || false;
    } catch (err) {
        console.error('Unable to fetch from database!');
        console.error(err?.message || err);
        return false;
    }
}

export async function update_user(username, password, role, enabled) {
    try {
        const users = client.db('lab5db').collection('users');

        const result = await users.updateOne(
            { username },
            {
                $set: {
                    username,
                    password,
                    role,
                    enabled,
                },
            },
            { upsert: true }
        );
        const inserted =
            (typeof result.upsertedCount === 'number' && result.upsertedCount > 0) ||
            !!result.upsertedId;

        if (inserted) {
            console.log('Added 1 user');
        } else {
            console.log('Added 0 user');
        }

        return true;
    } catch (err) {
        console.error('Unable to update the database!');
        console.error(err?.message || err);
        return false;
    }
}

export async function fetch_user(username) {
    try {
        const users = client.db('lab5db').collection('users');
        const user = await users.findOne({ username });
        return user;
    } catch (err) {
        console.error('Unable to fetch from database!');
        console.error(err?.message || err);
        return null;
    }
}

export async function username_exist(username) {
    try {
        const user = await fetch_user(username);
        return !!user;
    } catch (err) {
        console.error('Unable to fetch from database!');
        console.error(err?.message || err);
        return false;
    }
}
