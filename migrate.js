require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log("Connected to MongoDB successfully.");
    migrateData();
}).catch(err => {
    console.error("MongoDB connection error:", err);
});

// Define simple Schemas
const ConfigSchema = new mongoose.Schema({
    type: { type: String, required: true, unique: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true }
});

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const ConfigModel = mongoose.model('Config', ConfigSchema);
const UserModel = mongoose.model('User', UserSchema);

async function migrateData() {
    try {
        // 1. Migrate Users
        if (fs.existsSync('./users.json')) {
            const users = JSON.parse(fs.readFileSync('./users.json', 'utf8'));
            for (let user of users) {
                // Upsert to avoid duplicates if run multiple times
                await UserModel.updateOne({ email: user.email }, { $set: user }, { upsert: true });
            }
            console.log(`Migrated ${users.length} users.`);
        }

        // 2. Migrate Tasks
        if (fs.existsSync('./tasks.json')) {
            const tasksData = JSON.parse(fs.readFileSync('./tasks.json', 'utf8'));
            await ConfigModel.updateOne({ type: 'tasks' }, { $set: { data: tasksData } }, { upsert: true });
            console.log("Migrated tasks.json");
        }

        // 3. Migrate Trailhead Tasks
        if (fs.existsSync('./trailhead_tasks.json')) {
            const trailheadData = JSON.parse(fs.readFileSync('./trailhead_tasks.json', 'utf8'));
            await ConfigModel.updateOne({ type: 'trailhead_tasks' }, { $set: { data: trailheadData } }, { upsert: true });
            console.log("Migrated trailhead_tasks.json");
        }

        // 4. Migrate Task States
        if (fs.existsSync('./task-states.json')) {
            const statesData = JSON.parse(fs.readFileSync('./task-states.json', 'utf8'));
            await ConfigModel.updateOne({ type: 'task_states' }, { $set: { data: statesData } }, { upsert: true });
            console.log("Migrated task-states.json");
        }

        console.log("Migration complete!");
        process.exit(0);

    } catch (err) {
        console.error("Migration failed:", err);
        process.exit(1);
    }
}
