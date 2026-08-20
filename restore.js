require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');

mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        console.log("Connected to MongoDB Vault. Restoring files...");
        restoreData();
    })
    .catch(err => {
        console.error("MongoDB Connection Error:", err);
    });

const ConfigSchema = new mongoose.Schema({ type: String, data: mongoose.Schema.Types.Mixed });
const UserSchema = new mongoose.Schema({ name: String, email: String, password: String });
const ConfigModel = mongoose.model('Config', ConfigSchema);
const UserModel = mongoose.model('User', UserSchema);

async function restoreData() {
    try {
        // Restore Users
        const users = await UserModel.find({}, { _id: 0, __v: 0 });
        if (users.length > 0) {
            fs.writeFileSync('users.json', JSON.stringify(users, null, 2));
            console.log("✅ Restored users.json");
        }

        // Restore Tasks
        const tasksDoc = await ConfigModel.findOne({ type: 'tasks' });
        if (tasksDoc && tasksDoc.data) {
            fs.writeFileSync('tasks.json', JSON.stringify(tasksDoc.data, null, 2));
            console.log("✅ Restored tasks.json");
        }

        // Restore Trailhead Tasks
        const trailheadDoc = await ConfigModel.findOne({ type: 'trailhead_tasks' });
        if (trailheadDoc && trailheadDoc.data) {
            fs.writeFileSync('trailhead_tasks.json', JSON.stringify(trailheadDoc.data, null, 2));
            console.log("✅ Restored trailhead_tasks.json");
        }

        // Restore Task States
        const statesDoc = await ConfigModel.findOne({ type: 'task_states' });
        if (statesDoc && statesDoc.data) {
            fs.writeFileSync('task-states.json', JSON.stringify(statesDoc.data, null, 2));
            console.log("✅ Restored task-states.json");
        }

        console.log("\nAll files successfully restored to your local folder!");
        process.exit(0);
    } catch (err) {
        console.error("Failed to restore files:", err);
        process.exit(1);
    }
}
