const fs = require('fs');
let code = fs.readFileSync('public/index.html', 'utf8');

// Replace 1: Bundle Tasks
const target1 = `                const batteryHtml = isPremium 
                    ? \`<svg title="Low Battery (Premium Required)" stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" height="14" width="14" style="color: var(--error);"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4zM11 20v-5.5H9L13 7v5.5h2L11 20z"></path></svg>\`
                    : \`<svg title="Full Battery (Free)" stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" height="14" width="14" style="color: var(--success);"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"></path></svg>\`;

                // Bundle tasks always execute! If it's a premium task, it uses the premium model.
                const onclickAction = \`executeAppTask('\${domain}', '\${task.id}', \${isPremium})\`;`;

const replacement1 = `                const batteryHtml = isPremium 
                    ? \`<svg title="Low Battery (Premium Required)" stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" height="14" width="14" style="color: var(--error);"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4zM11 20v-5.5H9L13 7v5.5h2L11 20z"></path></svg>\`
                    : \`<svg title="Full Battery (Free)" stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" height="14" width="14" style="color: var(--success);"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"></path></svg>\`;

                const badgeHtml = task.badge ? \`<span style="background: \${task.badge.color}20; color: \${task.badge.color}; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">\${task.badge.text}</span>\` : '';

                // Bundle tasks always execute! If it's a premium task, it uses the premium model.
                const onclickAction = \`executeAppTask('\${domain}', '\${task.id}', \${isPremium})\`;`;

code = code.replace(target1, replacement1);


// Replace 2: App Details Tasks
const target2 = `                const batteryHtml = isPremium 
                    ? \`<svg title="Low Battery (Premium Required)" stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" height="14" width="14" style="color: var(--error);"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4zM11 20v-5.5H9L13 7v5.5h2L11 20z"></path></svg>\`
                    : \`<svg title="Full Battery (Free)" stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" height="14" width="14" style="color: var(--success);"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"></path></svg>\`;

                const onclickAction = isPremium ? \`showPremiumAlert()\` : \`executeAppTask('\${domain}', '\${task.id}', false)\`;`;

const replacement2 = `                const batteryHtml = isPremium 
                    ? \`<svg title="Low Battery (Premium Required)" stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" height="14" width="14" style="color: var(--error);"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4zM11 20v-5.5H9L13 7v5.5h2L11 20z"></path></svg>\`
                    : \`<svg title="Full Battery (Free)" stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" height="14" width="14" style="color: var(--success);"><path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z"></path></svg>\`;

                const badgeHtml = task.badge ? \`<span style="background: \${task.badge.color}20; color: \${task.badge.color}; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">\${task.badge.text}</span>\` : '';

                const onclickAction = isPremium ? \`showPremiumAlert()\` : \`executeAppTask('\${domain}', '\${task.id}', false)\`;`;

code = code.replace(target2, replacement2);

code = code.replace(/\$\{batteryHtml\}\n                            <\/div>/g, '\${badgeHtml}\n                                \${batteryHtml}\n                            </div>');

fs.writeFileSync('public/index.html', code);
console.log('Successfully injected badgeHtml!');
