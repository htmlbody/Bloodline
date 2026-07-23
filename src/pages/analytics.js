/* ================================================
   ANALYTICS DASHBOARD PAGE
   ================================================ */
async function renderAnalyticsPage() {
    const app = document.getElementById('app');

    // 1. Get Session & User
    const session = await Store.getSession();
    const user = session?.user;

    // 2. Identify Role (Robust)
    let isOrganizer = false;
    if (user) {
        if (user.email === 'jbcfb@gmail.com' || user.user_metadata?.role === 'organizer') {
            isOrganizer = true;
        } else {
            const orgReq = await Store.getOrganizerRequestByEmail(user.email);
            if (orgReq?.status === 'approved') isOrganizer = true;
        }
    }

    // 3. View Mode State
    let viewMode = localStorage.getItem('analytics_view_mode');
    if (!viewMode) {
        viewMode = isOrganizer ? 'personal' : 'global';
    }

    async function loadAndRender() {
        app.innerHTML = '<div class="loading-spinner" style="text-align:center;padding:100px">🩸 Updating analytics...</div>';

        try {
            let email = null;
            let orgName = null;

            if (isOrganizer && viewMode === 'personal' && user?.email) {
                email = user.email;
                const orgReq = await Store.getOrganizerRequestByEmail(email);
                orgName = orgReq?.organization || orgReq?.org_name;
            }

            // What Needs Attention fetch: Personal in Personal mode, Global in Global mode
            const todayActionsEmail = (isOrganizer && viewMode === 'personal') ? user.email : null;
            const todayActionsOrg = (isOrganizer && viewMode === 'personal') ? orgName : null;

            const [stats, monthlyStats, bloodGroupStats, stateStats, topCampaigns, todayActions] = await Promise.all([
                Store.getTotalStats(email, orgName),
                Store.getMonthlyStats(email, orgName),
                Store.getBloodGroupStats(email, orgName),
                Store.getStateStats(email, orgName),
                Store.getTopCampaigns(5, email, orgName),
                Store.getTodayActions(todayActionsEmail, todayActionsOrg)
            ]);

            // Helper to check if a campaign belongs to current user
            const isMyCampaign = (c) => {
                if (!isOrganizer) return false;
                if (c.creator_email && c.creator_email === user?.email) return true;
                if (orgName && c.organizer === orgName) return true;
                return false;
            };

            // Prepare monthly chart data (last 6 months)
            const now = new Date();
            const monthLabels = [];
            const monthCampaigns = [];
            const monthDonors = [];
            for (let i = 5; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                monthLabels.push(d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }));
                monthCampaigns.push(monthlyStats[key]?.campaigns || 0);
                monthDonors.push(monthlyStats[key]?.donors || 0);
            }

            const bgLabels = Object.keys(bloodGroupStats);
            const bgValues = Object.values(bloodGroupStats);

            // State heatmap
            const sortedStates = Object.entries(stateStats).sort((a, b) => b[1] - a[1]);
            const maxStateCount = sortedStates.length > 0 ? sortedStates[0][1] : 1;

            app.innerHTML = `
                <div class="page-enter page-section">
                    <div class="section-header" style="display:flex; flex-direction:column; align-items:center; text-align:center; gap:16px; margin-bottom:40px;">
                        <div style="display:flex; flex-direction:column; align-items:center;">
                            <div class="section-tag">📊 Dashboard</div>
                            <h2 class="section-title">Campaign Analytics</h2>
                            <p class="section-subtitle">${viewMode === 'personal' ? 'Your personal performance and impact' : 'Global trends and community impact across India'}</p>
                        </div>
                        
                        ${isOrganizer ? `
                            <div class="analytics-toggle-container" style="background:var(--bg-glass); padding:4px; border-radius:12px; border:1px solid var(--border-subtle); display:flex; gap:4px;">
                                <button class="btn btn-sm ${viewMode === 'global' ? 'btn-primary' : ''}" id="toggle-global" style="border-radius:8px; border:none; ${viewMode === 'global' ? '' : 'background:transparent; color:var(--text-muted)'}">Global View</button>
                                <button class="btn btn-sm ${viewMode === 'personal' ? 'btn-primary' : ''}" id="toggle-personal" style="border-radius:8px; border:none; ${viewMode === 'personal' ? '' : 'background:transparent; color:var(--text-muted)'}">My Stats</button>
                            </div>
                        ` : ''}
                    </div>

                    <!-- Today Section -->
                    <div class="today-section animate-on-scroll">
                        <h3 class="today-title">
                            <span>⚡</span> ${viewMode === 'personal' ? 'Your Tasks Today' : 'Global Campaign Feed'}
                        </h3>
                        <div class="today-items">
                            ${todayActions.todayCampaigns.concat(todayActions.upcomingCampaigns).slice(0, 6).map(c => {
                const clickable = !isOrganizer || isMyCampaign(c);

                // Determine Status Badge using centralized logic
                const dynamicStatus = Store.getCampaignStatus(c);
                let badgeText = 'Upcoming';
                let badgeColor = 'var(--bg-glass)';
                let textColor = 'var(--text-muted)';
                let borderColor = 'var(--border-subtle)';

                if (dynamicStatus === 'completed') {
                    badgeText = 'Completed';
                    badgeColor = 'rgba(74, 222, 128, 0.1)';
                    textColor = '#4ade80';
                    borderColor = 'rgba(74, 222, 128, 0.2)';
                } else if (dynamicStatus === 'active') {
                    badgeText = 'Live Now';
                    badgeColor = 'var(--blood-light)';
                    textColor = 'white';
                    borderColor = 'transparent';
                }

                return `
                                    <${clickable ? 'a href="#/campaign/' + c.id + '"' : 'div'} class="today-item" ${!clickable ? 'style="cursor:default"' : ''}>
                                        <div class="today-item-icon">${badgeText === 'Live Now' ? '🏥' : badgeText === 'Completed' ? '✅' : '📅'}</div>
                                        <div style="flex:1">
                                            <div class="today-item-text" style="display:flex; align-items:center; gap:8px">
                                                ${c.name}
                                                <span class="badge" style="background:${badgeColor}; color:${textColor}; border:1px solid ${borderColor}; font-size:0.65rem; padding:2px 8px; border-radius:100px; text-transform:uppercase; letter-spacing:0.5px">${badgeText}</span>
                                            </div>
                                            <div class="today-item-sub">${badgeText === 'Live Now' ? 'Active today' : badgeText === 'Completed' ? 'Finished — Thank you!' : 'Coming up on ' + new Date(c.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} — ${c.city}, ${c.state}</div>
                                        </div>
                                    </${clickable ? 'a' : 'div'}>
                                `;
            }).join('')}
                            ${todayActions.todayCampaigns.length === 0 && todayActions.upcomingCampaigns.length === 0 ? `
                                <div class="today-item">
                                    <div class="today-item-icon">🔮</div>
                                    <div>
                                        <div class="today-item-text">No campaigns found</div>
                                        <div class="today-item-sub"><a href="#/create-campaign" style="color:var(--blood-light)">Create one now →</a></div>
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Summary Cards -->
                    <div class="analytics-summary-grid">
                        <div class="analytics-summary-card animate-on-scroll stagger-1">
                            <div class="summary-trend up">↑ 12%</div>
                            <div class="summary-icon">🏥</div>
                            <div class="summary-value" data-count="${stats.totalCampaigns}" data-format="comma">0</div>
                            <div class="summary-label">Total Campaigns</div>
                        </div>
                        <div class="analytics-summary-card animate-on-scroll stagger-2">
                            <div class="summary-trend up">↑ 24%</div>
                            <div class="summary-icon">🫀</div>
                            <div class="summary-value" data-count="${stats.totalDonors}" data-format="comma">0</div>
                            <div class="summary-label">Donors Registered</div>
                        </div>
                        <div class="analytics-summary-card animate-on-scroll stagger-3">
                            <div class="summary-trend up">↑ 8%</div>
                            <div class="summary-icon">🔴</div>
                            <div class="summary-value" data-count="${stats.activeCampaigns}" data-format="comma">0</div>
                            <div class="summary-label">Active Campaigns</div>
                        </div>
                        <div class="analytics-summary-card animate-on-scroll stagger-4">
                            <div class="summary-trend up">↑ 36%</div>
                            <div class="summary-icon">💖</div>
                            <div class="summary-value" data-count="${stats.livesSaved}" data-format="comma">0</div>
                            <div class="summary-label">Lives Saved</div>
                        </div>
                    </div>

                    <!-- Charts Row -->
                    <div class="analytics-charts-row">
                        <div class="chart-card animate-on-scroll">
                            <div class="chart-card-header">
                                <h3 class="chart-title">Monthly Campaigns</h3>
                                <span style="font-size:0.78rem;color:var(--text-muted)">Last 6 months</span>
                            </div>
                            <div class="chart-canvas-container">
                                <canvas id="monthly-chart"></canvas>
                            </div>
                        </div>
                        <div class="chart-card animate-on-scroll">
                            <div class="chart-card-header">
                                <h3 class="chart-title">Blood Group Distribution</h3>
                            </div>
                            <div class="chart-canvas-container">
                                <canvas id="blood-group-chart"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- Top Campaigns & State Heatmap -->
                    <div class="analytics-charts-row">
                        <div class="chart-card animate-on-scroll">
                            <div class="chart-card-header">
                                <h3 class="chart-title">State-wise Distribution</h3>
                            </div>
                            <div class="heatmap-grid">
                                ${sortedStates.map(([state, count]) => {
                const intensity = Math.round((count / maxStateCount) * 100);
                const bg = `rgba(230, 57, 70, ${0.05 + (intensity / 100) * 0.25})`;
                const border = `rgba(230, 57, 70, ${0.1 + (intensity / 100) * 0.3})`;
                return `
                                        <div class="heatmap-cell" style="background:${bg};border:1px solid ${border}">
                                            <span>${state}</span>
                                            <span class="heatmap-count">${count}</span>
                                        </div>
                                    `;
            }).join('')}
                                ${sortedStates.length === 0 ? '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:20px">No data yet</p>' : ''}
                            </div>
                        </div>
                        <div class="chart-card animate-on-scroll">
                            <div class="chart-card-header">
                                <h3 class="chart-title">${viewMode === 'personal' ? '🏆 Your Top Campaigns' : '🏆 Global Top Campaigns'}</h3>
                            </div>
                            <ul class="leaderboard-list">
                                ${topCampaigns.map((c, i) => `
                                    <li class="leaderboard-item">
                                        <div class="leaderboard-rank ${i < 3 ? 'top-' + (i + 1) : ''}">${i + 1}</div>
                                        <div class="leaderboard-info">
                                            <div class="leaderboard-name">
                                                ${(!isOrganizer) ? `
                                                    <a href="#/campaign/${c.id}" style="color:inherit;transition:color 0.2s" onmouseover="this.style.color='var(--blood-light)'" onmouseout="this.style.color='inherit'">
                                                        ${c.name}
                                                    </a>
                                                ` : `
                                                    <span style="opacity:0.8">${c.name}</span>
                                                `}
                                            </div>
                                            <div class="leaderboard-location">📍 ${c.city || ''}, ${c.state || ''}</div>
                                        </div>
                                        <div class="leaderboard-count">${c.enrolled_count || 0}</div>
                                    </li>
                                `).join('')}
                                ${topCampaigns.length === 0 ? '<li style="text-align:center;color:var(--text-muted);padding:20px">No campaigns yet</li>' : ''}
                            </ul>
                        </div>
                    </div>

                    <!-- Monthly Donors Chart -->
                    <div class="chart-card animate-on-scroll" style="margin-bottom:32px">
                        <div class="chart-card-header">
                            <h3 class="chart-title">Monthly Donor Enrollments</h3>
                            <span style="font-size:0.78rem;color:var(--text-muted)">Last 6 months</span>
                        </div>
                        <div class="chart-canvas-container">
                            <canvas id="monthly-donors-chart"></canvas>
                        </div>
                    </div>

                    <!-- CTA -->
                    <div class="cta-section animate-on-scroll">
                        <h2 class="cta-title">Grow Your Impact</h2>
                        <p class="cta-subtitle">Create more campaigns and reach more donors across India</p>
                        <div class="hero-actions" style="justify-content:center">
                            <a href="#/create-campaign" class="btn btn-primary btn-lg">Create New Campaign</a>
                        </div>
                    </div>
                </div>
            `;

            // Setup listeners for toggle
            if (isOrganizer) {
                document.getElementById('toggle-global').onclick = () => {
                    viewMode = 'global';
                    localStorage.setItem('analytics_view_mode', 'global');
                    loadAndRender();
                };
                document.getElementById('toggle-personal').onclick = () => {
                    viewMode = 'personal';
                    localStorage.setItem('analytics_view_mode', 'personal');
                    loadAndRender();
                };
            }

            // Draw charts after render
            setTimeout(() => {
                Charts.drawBarChart(document.getElementById('monthly-chart'), {
                    labels: monthLabels,
                    values: monthCampaigns
                });

                if (bgLabels.length > 0) {
                    Charts.drawDonutChart(document.getElementById('blood-group-chart'), {
                        labels: bgLabels,
                        values: bgValues
                    });
                }

                Charts.drawBarChart(document.getElementById('monthly-donors-chart'), {
                    labels: monthLabels,
                    values: monthDonors
                });

                Animations.initScrollAnimations();
                Animations.initRipples();
            }, 200);
        } catch (error) {
            console.error(error);
            app.innerHTML = `<div class="no-results">Error loading analytics dashboard: ${error.message}</div>`;
        }
    }

    await loadAndRender();
}
