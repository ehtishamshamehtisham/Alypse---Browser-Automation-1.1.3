const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const LWC_DIR = path.join(process.cwd(), 'force-app/main/default/lwc/helloWorld');

if (!fs.existsSync(LWC_DIR)) {
  fs.mkdirSync(LWC_DIR, { recursive: true });
}

// 1. helloWorld.html
const htmlContent = `<template>
  <lightning-card title="HelloWorld" icon-name="custom:custom14">
    <div class="slds-m-around_medium">
      <p>Hello, {greeting}!</p>
      <lightning-input label="Name" value={greeting} onchange={changeHandler}></lightning-input>
    </div>
  </lightning-card>
</template>`;
fs.writeFileSync(path.join(LWC_DIR, 'helloWorld.html'), htmlContent);

// 2. helloWorld.js
const jsContent = `import { LightningElement } from 'lwc';
export default class HelloWorld extends LightningElement {
        greeting = 'World';
        changeHandler(event) {
        this.greeting = event.target.value;
        }
}`;
fs.writeFileSync(path.join(LWC_DIR, 'helloWorld.js'), jsContent);

// 3. helloWorld.js-meta.xml
const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata" fqn="helloWorld">
    <apiVersion>63.0</apiVersion>
    <isExposed>true</isExposed>
    <targets>
    <target>lightning__AppPage</target>
    <target>lightning__RecordPage</target>
    <target>lightning__HomePage</target>
    </targets>
</LightningComponentBundle>`;
fs.writeFileSync(path.join(LWC_DIR, 'helloWorld.js-meta.xml'), xmlContent);

console.log('Created helloWorld Lightning Web Component files.');

console.log('Deploying LWC to org...');
try {
  execSync('sf project deploy start --metadata LightningComponentBundle:helloWorld', { cwd: process.cwd(), stdio: 'inherit' });
  console.log('Successfully deployed helloWorld LWC!');
} catch (error) {
  console.error('Deployment failed:', error.message);
  process.exit(1);
}
