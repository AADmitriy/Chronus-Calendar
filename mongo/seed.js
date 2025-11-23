// seed.js
// Fully re-seeds MongoDB with test data for users, calendars and events.
// WARNING: this script will CLEAR existing data in the target collections.

import { MongoClient, ObjectId } from 'mongodb';
import bcrypt from 'bcrypt';
import config from './config.json' with { type: 'json' };

// Same as in authController.js
const saltRounds = 5;
const PLAIN_PASSWORD = 'Test1234';

function newId() {
    // App uses stringified ObjectId: see Model base class
    return new ObjectId().toString();
}

async function seed() {
    const client = new MongoClient(config.url);

    try {
        await client.connect();
        const db = client.db(config.dbName);

        const usersCol = db.collection('users');
        const calendarsCol = db.collection('calendars');
        const eventsCol = db.collection('events');

        console.log('Connected to MongoDB, starting cleanup…');

        // Clear existing data
        await Promise.all([
            usersCol.deleteMany({}),
            calendarsCol.deleteMany({}),
            eventsCol.deleteMany({}),
        ]);
        console.log('Cleared collections: users, calendars, events');

        const hashedPassword = await bcrypt.hash(PLAIN_PASSWORD, saltRounds);

        // Pre-generate ids for users
        const vladId = newId();
        const aliceId = newId();
        const bobId = newId();
        const charlieId = newId();

        // Main calendars for each user
        const vladMainCalId = newId();
        const aliceMainCalId = newId();
        const bobMainCalId = newId();
        const charlieMainCalId = newId();

        // Shared calendars
        const teamCalId = newId();
        const projectCalId = newId();

        // Users
        const users = [
            {
                _id: vladId,
                login: 'vlad_zap',
                full_name: 'Vlad Zap',
                email: 'detiv14952@fermiro.com',
                password: hashedPassword,
                main_calendar: vladMainCalId,
                external: [teamCalId, projectCalId], // shared calendars Vlad has access to
            },
            {
                _id: aliceId,
                login: 'alice',
                full_name: 'Alice Example',
                email: 'alice@example.com',
                password: hashedPassword,
                main_calendar: aliceMainCalId,
                external: [teamCalId], // has access to Team calendar
            },
            {
                _id: bobId,
                login: 'bob',
                full_name: 'Bob Example',
                email: 'bob@example.com',
                password: hashedPassword,
                main_calendar: bobMainCalId,
                external: [teamCalId, projectCalId], // reader/editor on shared calendars
            },
            {
                _id: charlieId,
                login: 'charlie',
                full_name: 'Charlie Example',
                email: 'charlie@example.com',
                password: hashedPassword,
                main_calendar: charlieMainCalId,
                external: [projectCalId], // has access to Project calendar
            },
        ];

        // Calendars: main + shared
        const calendars = [
            // Main calendars (similar to registration flow)
            {
                _id: vladMainCalId,
                name: 'Main',
                owner_id: vladId,
                events: [],
                editors: {}, // no extra editors
            },
            {
                _id: aliceMainCalId,
                name: 'Main',
                owner_id: aliceId,
                events: [],
                editors: {},
            },
            {
                _id: bobMainCalId,
                name: 'Main',
                owner_id: bobId,
                events: [],
                editors: {},
            },
            {
                _id: charlieMainCalId,
                name: 'Main',
                owner_id: charlieId,
                events: [],
                editors: {},
            },

            // Shared calendars
            {
                _id: teamCalId,
                name: 'Team Calendar',
                owner_id: vladId,
                events: [],
                // editors: true -> editor, false -> reader
                editors: {
                    [aliceId]: true,   // Alice can edit
                    [bobId]: false,    // Bob is reader
                },
            },
            {
                _id: projectCalId,
                name: 'Project X',
                owner_id: bobId,
                events: [],
                editors: {
                    [vladId]: true,    // Vlad is editor
                    [charlieId]: false // Charlie is reader
                },
            },
        ];

        // Helper to create events relative to "now" so seed data is always fresh
        const now = new Date();
        const makeEvent = ({
            calendarId,
            authorId,
            title,
            description,
            dayOffset = 0,
            startHour = 9,
            durationHours = 1,
        }) => {
            const start = new Date(now);
            start.setDate(start.getDate() + dayOffset);
            start.setHours(startHour, 0, 0, 0);

            const end = new Date(start);
            end.setHours(start.getHours() + durationHours);

            return {
                _id: newId(),
                calendar_id: calendarId,
                author_id: authorId,
                title,
                description,
                begin: start.toISOString(),
                end: end.toISOString(),
            };
        };

        // Example events on shared calendars:
        // - today
        // - tomorrow
        // - one week later
        const events = [
            // Team calendar - today
            makeEvent({
                calendarId: teamCalId,
                authorId: vladId,
                title: 'Daily Standup',
                description: 'Quick sync for today\'s tasks.',
                dayOffset: 0,
                startHour: 9,
                durationHours: 0.5,
            }),
            makeEvent({
                calendarId: teamCalId,
                authorId: aliceId,
                title: 'UI Review',
                description: 'Review latest UI changes together.',
                dayOffset: 0,
                startHour: 14,
                durationHours: 1,
            }),

            // Team calendar - tomorrow
            makeEvent({
                calendarId: teamCalId,
                authorId: vladId,
                title: 'Planning Session',
                description: 'Plan tasks for tomorrow and this week.',
                dayOffset: 1,
                startHour: 10,
                durationHours: 1,
            }),

            // Team calendar - one week later
            makeEvent({
                calendarId: teamCalId,
                authorId: aliceId,
                title: 'Weekly Team Sync',
                description: 'Review progress and blockers for the week.',
                dayOffset: 7,
                startHour: 11,
                durationHours: 1,
            }),

            // Project X calendar - today
            makeEvent({
                calendarId: projectCalId,
                authorId: bobId,
                title: 'Project X Briefing',
                description: 'Overview of current status and next steps.',
                dayOffset: 0,
                startHour: 16,
                durationHours: 1,
            }),

            // Project X calendar - tomorrow
            makeEvent({
                calendarId: projectCalId,
                authorId: vladId,
                title: 'API Design Session',
                description: 'Discuss API changes for Project X.',
                dayOffset: 1,
                startHour: 15,
                durationHours: 1.5,
            }),

            // Project X calendar - one week later
            makeEvent({
                calendarId: projectCalId,
                authorId: bobId,
                title: 'Sprint Planning - Project X',
                description: 'Plan the next sprint focused on Project X.',
                dayOffset: 7,
                startHour: 13,
                durationHours: 2,
            }),
        ];

        // Insert data
        await usersCol.insertMany(users);
        await calendarsCol.insertMany(calendars);
        if (events.length > 0) {
            await eventsCol.insertMany(events);
        }

        console.log('Seeding completed successfully.');
        console.log('You can log in with any of these users (password is the same for all):');
        users.forEach(u => {
            console.log(`  Login: ${u.login}, Email: ${u.email}, Password: ${PLAIN_PASSWORD}`);
        });
    } catch (err) {
        console.error('Error while seeding database:', err);
        throw err;
    } finally {
        await client.close();
        console.log('MongoDB connection closed.');
    }
}

seed().catch(() => process.exit(1));
