const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const JavaScriptObfuscator = require('javascript-obfuscator');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://mdehtisham2023_db_user:hTAZZxe0aghML1pT@cluster0.pccvw6o.mongodb.net/alypse?retryWrites=true&w=majority&appName=Cluster0';

// Define the Schema for storing scripts
const ScriptSchema = new mongoose.Schema({
    filename: String,
    code: String,
    updatedAt: { type: Date, default: Date.now }
});

const ScriptModel = mongoose.model('ScriptData', ScriptSchema);

async function uploadScripts() {
    try {
        await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('✅ Connected to MongoDB');

        const dreamhouseDir = path.join(__dirname, 'Dreamhouse');
        const files = fs.readdirSync(dreamhouseDir).filter(file => file.endsWith('.js'));

        for (const file of files) {
            const filePath = path.join(dreamhouseDir, file);
            let code = fs.readFileSync(filePath, 'utf8');

            console.log(`Obfuscating ${file}...`);
            const obfuscationResult = JavaScriptObfuscator.obfuscate(code, {
                compact: true,
                controlFlowFlattening: true,
                deadCodeInjection: false,
                debugProtection: false,
                disableConsoleOutput: false,
                stringArray: true,
            });
            const obfuscatedCode = obfuscationResult.getObfuscatedCode();

            // Upsert to MongoDB
            await ScriptModel.findOneAndUpdate(
                { filename: file },
                { code: obfuscatedCode, updatedAt: Date.now() },
                { upsert: true, new: true }
            );
            console.log(`✅ Uploaded ${file} to MongoDB`);
        }
        
        // Also upload any scripts in root that we might need, like replace_sf.js if it exists, etc.
        // But for now just Dreamhouse
        console.log('🎉 All scripts obfuscated and uploaded successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error uploading scripts:', err);
        process.exit(1);
    }
}

uploadScripts();
