const fs = require('fs');

let html = fs.readFileSync('public/index.html', 'utf8');

// ============================================================
// 1. SEARCH in Explore Apps Grid (filter app cards by name)
// ============================================================
const exploreHeaderTarget = `            <div class="explore-header">
                <h2>Explore Apps</h2>
                <p>Discover available applications and tasks supported by your Browser Agent.</p>
            </div>
            <div class="app-grid" id="app-grid"></div>`;

const exploreHeaderReplacement = `            <div class="explore-header">
                <h2>Explore Apps</h2>
                <p>Discover available applications and tasks supported by your Browser Agent.</p>
                <div style="margin-top:16px; position:relative;">
                    <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" height="16" width="16" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--text-muted); pointer-events:none;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input id="explore-search" type="text" placeholder="Search apps..." oninput="filterAppGrid(this.value)" autocomplete="off" style="width:100%; box-sizing:border-box; background:var(--surface2); border:1px solid var(--border); color:var(--text); padding:10px 12px 10px 38px; border-radius:10px; outline:none; font-size:14px; transition:border-color 0.2s;" onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
                </div>
            </div>
            <div class="app-grid" id="app-grid"></div>`;

html = html.replace(exploreHeaderTarget, exploreHeaderReplacement);
console.log('1. Explore Apps search bar injected:', !html.includes(exploreHeaderTarget) ? 'YES' : 'NO (check)');

// ============================================================
// 2. SEARCH in Bundle List (filter bundles)
// ============================================================
const bundleHeaderTarget = `            <div class="explore-header">
                <h2>Bundles</h2>
                <p>Activate curated workflow bundles for your agent.</p>
            </div>`;

const bundleHeaderReplacement = `            <div class="explore-header">
                <h2>Bundles</h2>
                <p>Activate curated workflow bundles for your agent.</p>
                <div style="margin-top:16px; position:relative;">
                    <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" height="16" width="16" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--text-muted); pointer-events:none;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input id="bundle-search" type="text" placeholder="Search bundles..." oninput="filterBundleList(this.value)" autocomplete="off" style="width:100%; box-sizing:border-box; background:var(--surface2); border:1px solid var(--border); color:var(--text); padding:10px 12px 10px 38px; border-radius:10px; outline:none; font-size:14px; transition:border-color 0.2s;" onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
                </div>
            </div>`;

html = html.replace(bundleHeaderTarget, bundleHeaderReplacement);
console.log('2. Bundle list search bar injected:', !html.includes(bundleHeaderTarget) ? 'YES' : 'NO (check)');

// ============================================================
// 3. JS: filterAppGrid and filterBundleList functions
//    Also update showAppDetails and showBundleTasks to include search in details view
// ============================================================
// Inject JS just before closing </script> of the main script block
// Find the renderAppGrid function and add filterAppGrid right after it
const renderAppGridEnd = `        }\n\n        window.showPremiumAlert`;
const renderAppGridReplacement = `        }

        function filterAppGrid(query) {
            const q = query.trim().toLowerCase();
            const cards = document.querySelectorAll('#app-grid .app-card');
            let found = 0;
            cards.forEach(card => {
                const name = card.querySelector('.app-title')?.textContent?.toLowerCase() || '';
                const visible = !q || name.includes(q);
                card.style.display = visible ? '' : 'none';
                if (visible) found++;
            });
            // Show no-results message
            let noRes = document.getElementById('explore-no-results');
            if (!noRes) {
                noRes = document.createElement('div');
                noRes.id = 'explore-no-results';
                noRes.style = 'grid-column:1/-1; text-align:center; padding:48px 0; color:var(--text-muted); font-size:15px;';
                noRes.textContent = 'No apps found.';
                document.getElementById('app-grid').appendChild(noRes);
            }
            noRes.style.display = found === 0 ? 'block' : 'none';
        }

        window.showPremiumAlert`;

html = html.replace(renderAppGridEnd, renderAppGridReplacement);
console.log('3. filterAppGrid JS injected:', html.includes('function filterAppGrid') ? 'YES' : 'NO (check)');

// ============================================================
// 4. Add search bar in App Details view (inject into showAppDetails html string)
// ============================================================
// Find the action-list div inside showAppDetails and inject search bar above it
const actionListTarget = `                <div class="action-list">
            \`;
            
            for (let i = 0; i < actions.length; i++) {`;

const actionListReplacement = `                <div style="position:relative; margin-bottom:16px;">
                    <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" height="16" width="16" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--text-muted); pointer-events:none;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input id="app-detail-search" type="text" placeholder="Search tasks..." oninput="filterActionCards(this.value, 'app-detail-list')" autocomplete="off" style="width:100%; box-sizing:border-box; background:var(--surface2); border:1px solid var(--border); color:var(--text); padding:10px 12px 10px 38px; border-radius:10px; outline:none; font-size:14px; transition:border-color 0.2s;" onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
                </div>
                <div class="action-list" id="app-detail-list">
            \`;
            
            for (let i = 0; i < actions.length; i++) {`;

html = html.replace(actionListTarget, actionListReplacement);
console.log('4. App details search bar injected:', html.includes('app-detail-search') ? 'YES' : 'NO (check)');

// ============================================================
// 5. Add search bar in Bundle Details view (inject into showBundleTasks html string)
// ============================================================
const bundleActionListTarget = `            for (const task of actions) {`;
const bundleActionListMatches = [...html.matchAll(/for \(const task of actions\) \{/g)];
console.log('Bundle action list occurrences:', bundleActionListMatches.length);

// Find the bundle-details-view section with "bundle-details-list" approach
// We need to inject search before the tasks loop in showBundleTasks
// Find the pattern just before the loop in showBundleTasks
const bundleSearchTarget = `            html += \`</div>\`;\n            detailsView.innerHTML = html;`;
const bundleSearchReplacement = `            html += \`</div>\`;\n            detailsView.innerHTML = html + \`<div id="bundle-no-results" style="display:none; text-align:center; padding:48px 0; color:var(--text-muted); font-size:15px;">No tasks found.</div>\`;`;

html = html.replace(bundleSearchTarget, bundleSearchReplacement);

// Now inject search bar in bundle details header
const bundleDetailsHeaderTarget = `                    <p>All tasks included in the Platform Developer bundle.</p>`;
const bundleDetailsHeaderReplacement = `                    <p>All tasks included in the Platform Developer bundle.</p>
                    <div style="position:relative; margin-top:16px;">
                        <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" height="16" width="16" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--text-muted); pointer-events:none;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        <input id="bundle-detail-search" type="text" placeholder="Search tasks..." oninput="filterBundleTasks(this.value)" autocomplete="off" style="width:100%; box-sizing:border-box; background:var(--surface2); border:1px solid var(--border); color:var(--text); padding:10px 12px 10px 38px; border-radius:10px; outline:none; font-size:14px; transition:border-color 0.2s;" onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
                    </div>`;

html = html.replace(bundleDetailsHeaderTarget, bundleDetailsHeaderReplacement);
console.log('5. Bundle details search bar injected:', html.includes('bundle-detail-search') ? 'YES' : 'NO (check)');

// ============================================================
// 6. Inject filterActionCards and filterBundleTasks and filterBundleList JS
// ============================================================
const filterFunctions = `
        function filterActionCards(query, listId) {
            const q = query.trim().toLowerCase();
            const list = document.getElementById(listId);
            if (!list) return;
            const cards = list.querySelectorAll('.action-card');
            let found = 0;
            cards.forEach(card => {
                const title = card.querySelector('.action-card-title')?.textContent?.toLowerCase() || '';
                const subtitle = card.querySelector('.action-card-subtitle')?.textContent?.toLowerCase() || '';
                const visible = !q || title.includes(q) || subtitle.includes(q);
                card.style.display = visible ? '' : 'none';
                if (visible) found++;
            });
        }

        function filterBundleTasks(query) {
            const q = query.trim().toLowerCase();
            const details = document.getElementById('bundle-details-view');
            if (!details) return;
            const cards = details.querySelectorAll('.action-card');
            let found = 0;
            cards.forEach(card => {
                const title = card.querySelector('.action-card-title')?.textContent?.toLowerCase() || '';
                const subtitle = card.querySelector('.action-card-subtitle')?.textContent?.toLowerCase() || '';
                const visible = !q || title.includes(q) || subtitle.includes(q);
                card.style.display = visible ? '' : 'none';
                if (visible) found++;
            });
            const noRes = document.getElementById('bundle-no-results');
            if (noRes) noRes.style.display = found === 0 ? 'block' : 'none';
        }

        function filterBundleList(query) {
            const q = query.trim().toLowerCase();
            const container = document.querySelector('#bundle-list-view [style*="max-width: 800px"]');
            if (!container) return;
            const items = container.querySelectorAll('[onclick*="showBundleTasks"]');
            let found = 0;
            items.forEach(item => {
                const text = item.textContent?.toLowerCase() || '';
                const visible = !q || text.includes(q);
                item.style.display = visible ? '' : 'none';
                if (visible) found++;
            });
        }
`;

// Inject right before renderAppGrid function
const renderAppGridFuncTarget = `        function renderAppGrid() {`;
html = html.replace(renderAppGridFuncTarget, filterFunctions + `        function renderAppGrid() {`);
console.log('6. Filter JS functions injected:', html.includes('function filterActionCards') ? 'YES' : 'NO (check)');

// ============================================================
// 7. Clear search bars when navigating to a view
// ============================================================
// When showExploreApps is called, clear the search
const showExploreTarget = `            renderAppGrid();
        }`;
const showExploreReplacement = `            // Clear search on open
            const exploreSearch = document.getElementById('explore-search');
            if (exploreSearch) exploreSearch.value = '';
            filterAppGrid('');
            renderAppGrid();
        }`;

html = html.replace(showExploreTarget, showExploreReplacement);
console.log('7. Clear explore search on open:', html.includes("Clear search on open") ? 'YES' : 'NO (check)');

fs.writeFileSync('public/index.html', html);
console.log('\n✅ All 4 search bars successfully injected!');
