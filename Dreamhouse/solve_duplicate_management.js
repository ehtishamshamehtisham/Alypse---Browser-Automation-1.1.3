const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const REPO_DIR = path.join(__dirname, 'force-app');
const MATCHING_RULES_DIR = path.join(REPO_DIR, 'main', 'default', 'matchingRules');

// Ensure directory exists
if (!fs.existsSync(MATCHING_RULES_DIR)) {
    fs.mkdirSync(MATCHING_RULES_DIR, { recursive: true });
}

console.log('Creating Contact Matching Rule...');
const matchingRuleXml = `<?xml version="1.0" encoding="UTF-8"?>
<MatchingRules xmlns="http://soap.sforce.com/2006/04/metadata">
    <matchingRules>
        <fullName>Contact_with_Fuzzy_Logic</fullName>
        <label>Contact with Fuzzy Logic</label>
        <matchingRuleItems>
            <blankValueBehavior>NullNotAllowed</blankValueBehavior>
            <fieldName>Email</fieldName>
            <matchingMethod>Exact</matchingMethod>
        </matchingRuleItems>
        <matchingRuleItems>
            <blankValueBehavior>NullNotAllowed</blankValueBehavior>
            <fieldName>FirstName</fieldName>
            <matchingMethod>FirstName</matchingMethod>
        </matchingRuleItems>
        <ruleStatus>Active</ruleStatus>
    </matchingRules>
</MatchingRules>`;

const matchingRulePath = path.join(MATCHING_RULES_DIR, 'Contact.matchingRule-meta.xml');
fs.writeFileSync(matchingRulePath, matchingRuleXml);

console.log('Deploying Matching Rule...');
try {
    execSync(`sf project deploy start --source-dir "${matchingRulePath}" --ignore-conflicts`, { cwd: __dirname, stdio: 'inherit' });
    console.log('✅ Deployment successful!');
} catch (err) {
    console.error('❌ Error during deployment.');
    process.exit(1);
}

console.log('Done!');
