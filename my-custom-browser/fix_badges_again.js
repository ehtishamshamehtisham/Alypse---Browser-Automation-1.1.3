const fs = require('fs');

let code = fs.readFileSync('public/index.html', 'utf8');

const regex1 = /const onclickAction = `executeAppTask\('\\$\{domain\}', '\\$\{task\.id\}', \$\{isPremium\}\)`;/g;
const replacement1 = `const badgeHtml = task.badge ? \\\`<span style="background: \${task.badge.color}20; color: \${task.badge.color}; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; margin-left: 8px;">\${task.badge.text}</span>\\\` : '';

                const onclickAction = \\\`executeAppTask('\${domain}', '\${task.id}', \${isPremium})\\\`;`;

code = code.replace(regex1, replacement1);

const regex2 = /const onclickAction = isPremium \? `showPremiumAlert\(\)` : `executeAppTask\('\\$\{domain\}', '\\$\{task\.id\}', false\)`;/g;
const replacement2 = `const badgeHtml = task.badge ? \\\`<span style="background: \${task.badge.color}20; color: \${task.badge.color}; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; margin-left: 8px;">\${task.badge.text}</span>\\\` : '';

                const onclickAction = isPremium ? \\\`showPremiumAlert()\\\` : \\\`executeAppTask('\${domain}', '\${task.id}', false)\\\`;`;

code = code.replace(regex2, replacement2);

const regex3 = /\$\{batteryHtml\}\n\s*<\/div>/g;
const replacement3 = `\${badgeHtml}
                                \${batteryHtml}
                            </div>`;

code = code.replace(regex3, replacement3);

// Fix the backslash escape artifacts I just made in the replacement templates
code = code.replace(/\\`/g, '`');

fs.writeFileSync('public/index.html', code);
console.log("Successfully injected badgeHtml: " + code.includes('badgeHtml'));
