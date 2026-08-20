const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'my-custom-browser');
const destDir = __dirname;

const filesToCopy = [
    'main.js',
    'new-tab.html',
    'style.css',
    'widget.html',
    'widget.css',
    'widget.js',
    'preload.js',
    'renderer.js',
    'icon.png',
    'bookmarks.html',
    'history.html',
    'settings.html',
    'downloads.html',
    'privacy.html',
    'terms.html',
    'blog-view.html'
];

console.log("--- Migrating Frontend Files ---");
filesToCopy.forEach(file => {
    const srcPath = path.join(srcDir, file);
    const destPath = path.join(destDir, file);
    if (fs.existsSync(srcPath)) {
        fs.copyFileSync(srcPath, destPath);
        console.log(`Copied ${file} to root.`);
    } else {
        console.log(`⚠️ Warning: ${file} not found in my-custom-browser.`);
    }
});

console.log("\n--- Migrating Backend Files ---");
const backendSrc = path.join(srcDir, 'backend');
const backendFilesToCopy = [
    'server.js'
];

backendFilesToCopy.forEach(file => {
    const srcPath = path.join(backendSrc, file);
    const destPath = path.join(destDir, file);
    if (fs.existsSync(srcPath)) {
        fs.copyFileSync(srcPath, destPath);
        console.log(`Copied backend/${file} to root.`);
    } else {
        console.log(`⚠️ Warning: backend/${file} not found in my-custom-browser.`);
    }
});

const publicSrc = path.join(backendSrc, 'public');
const publicDest = path.join(destDir, 'public');
if (!fs.existsSync(publicDest)) fs.mkdirSync(publicDest);

if (fs.existsSync(path.join(publicSrc, 'index.html'))) {
    fs.copyFileSync(path.join(publicSrc, 'index.html'), path.join(publicDest, 'index.html'));
    console.log(`Copied backend/public/index.html to root/public.`);
}

console.log("\n--- Modifying main.js to spawn root server.js ---");
const mainJsPath = path.join(destDir, 'main.js');
if (fs.existsSync(mainJsPath)) {
    let mainJsContent = fs.readFileSync(mainJsPath, 'utf8');
    mainJsContent = mainJsContent.replace("const serverPath = path.join(__dirname, 'backend', 'server.js');", "const serverPath = path.join(__dirname, 'server.js');");
    fs.writeFileSync(mainJsPath, mainJsContent);
    console.log(`Updated main.js to use root server.js.`);
}

console.log("\n--- Updating package.json dependencies ---");
const srcPkgPath = path.join(srcDir, 'package.json');
const destPkgPath = path.join(destDir, 'package.json');

if (fs.existsSync(srcPkgPath) && fs.existsSync(destPkgPath)) {
    const srcPkg = JSON.parse(fs.readFileSync(srcPkgPath, 'utf8'));
    const destPkg = JSON.parse(fs.readFileSync(destPkgPath, 'utf8'));
    
    // Merge dependencies
    destPkg.dependencies = { ...destPkg.dependencies, ...srcPkg.dependencies };
    destPkg.devDependencies = { ...destPkg.devDependencies, ...srcPkg.devDependencies };
    
    // Add missing scripts if any
    destPkg.scripts = { ...destPkg.scripts, ...srcPkg.scripts };
    
    fs.writeFileSync(destPkgPath, JSON.stringify(destPkg, null, 2));
    console.log(`Merged package.json dependencies.`);
}

console.log("\n✅ Migration complete!");
