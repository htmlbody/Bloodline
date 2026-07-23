/* ================================================
   CAMPAIGNS LIST PAGE
   ================================================ */
function renderCampaignsPage() {
    const states = getStates();
    const app = document.getElementById('app');

    app.innerHTML = `
        <div class="page-enter page-section">
            <div class="section-header">
                <div class="section-tag">🏥 Active Drives</div>
                <h2 class="section-title">Blood Donation Campaigns</h2>
                <p class="section-subtitle">Find and join campaigns near you across India</p>
            </div>

            <!-- Filter Bar -->
            <div class="campaigns-filter-bar animate-on-scroll" id="campaigns-filter-bar">
                <div class="filter-group">
                    <label for="filter-state">State</label>
                    <select id="filter-state">
                        <option value="">All States</option>
                        ${states.map(s => `<option value="${s}">${s}</option>`).join('')}
                    </select>
                </div>
                <div class="filter-group">
                    <label for="filter-city">City</label>
                    <select id="filter-city" disabled>
                        <option value="">All Cities</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label for="filter-status">Status</label>
                    <select id="filter-status">
                        <option value="">All</option>
                        <option value="active">Active</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
                <div class="filter-group" style="flex:0">
                    <label>&nbsp;</label>
                    <button class="btn btn-primary btn-sm" id="filter-reset">Reset</button>
                </div>
            </div>

            <!-- Campaign Cards Grid -->
            <div class="campaigns-grid" id="campaigns-grid"></div>
        </div>
    `;

    const stateSelect = document.getElementById('filter-state');
    const citySelect = document.getElementById('filter-city');
    const statusSelect = document.getElementById('filter-status');
    const resetBtn = document.getElementById('filter-reset');

    async function renderCampaigns() {
        const session = await Store.getSession();
        const user = session?.user;

        // Robust Role Detection
        let isOrganizer = false;
        if (user) {
            if (user.email === 'jbcfb@gmail.com' || user.user_metadata?.role === 'organizer') {
                isOrganizer = true;
            } else {
                const orgReq = await Store.getOrganizerRequestByEmail(user.email);
                if (orgReq?.status === 'approved') isOrganizer = true;
            }
        }
        const role = isOrganizer ? 'organizer' : 'donor';

        const state = stateSelect.value;
        const city = citySelect.value;
        const status = statusSelect.value;

        const grid = document.getElementById('campaigns-grid');
        grid.innerHTML = '<div class="loading-spinner" style="grid-column:1/-1;text-align:center;padding:40px">🩸 Loading campaigns...</div>';

        try {
            let campaigns = await Store.getCampaigns();

            /* 
               ROLE-BASED FILTERING REMOVED: 
               We now allow everyone (including organizers) to see all campaigns for better discovery.
               Personal management is handled in the Analytics dashboard.
            */

            if (state) campaigns = campaigns.filter(c => c.state === state);
            if (city) campaigns = campaigns.filter(c => c.city === city);
            if (status) campaigns = campaigns.filter(c => c.status === status);

            // Sort: active first, then upcoming, then completed
            const order = { active: 0, upcoming: 1, completed: 2 };
            campaigns.sort((a, b) => (order[a.status] || 9) - (order[b.status] || 9));

            if (campaigns.length === 0) {
                grid.innerHTML = `
                    <div class="no-results" style="grid-column:1/-1">
                        <div class="no-results-icon">🔍</div>
                        <div class="no-results-text">No campaigns found</div>
                        <p style="color:var(--text-muted);margin-bottom:20px">Try changing your filters${isOrganizer ? ' or create a new campaign' : ''}</p>
                        ${isOrganizer ? '<a href="#/create-campaign" class="btn btn-primary btn-sm">Create Campaign</a>' : ''}
                    </div>
                `;
                return;
            }

            grid.innerHTML = campaigns.map((c, i) => {
                const enrolled = c.enrolled_count || 0;
                const goal = c.goal || 100;
                const pct = Math.min(Math.round((enrolled / goal) * 100), 100);
                const dateStr = c.date ? new Date(c.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD';

                // Get dynamic status
                const dynamicStatus = Store.getCampaignStatus(c);

                return `
                    <div class="campaign-card" onclick="window.location.hash='#/campaign/${c.id}'" style="animation-delay:${i * 0.08}s">
                            <div class="campaign-card-header">
                                <div class="campaign-status ${dynamicStatus}">${dynamicStatus}</div>
                                <h3 class="campaign-card-title">${c.name}</h3>
                                <div class="campaign-card-location">📍 ${c.city}, ${c.state}</div>
                            </div>
                        <div class="campaign-card-body">
                            <div class="campaign-meta">
                                <div class="campaign-meta-item">
                                    <span>Organizer</span>
                                    <span class="meta-value">${c.organizer || 'Community'}</span>
                                </div>
                                <div class="campaign-meta-item">
                                    <span>Enrolled</span>
                                    <span class="meta-value">${enrolled} / ${goal}</span>
                                </div>
                            </div>
                            <div class="strength-bar-container">
                                <div class="strength-bar-label">
                                    <span>Campaign Strength</span>
                                    <span>${pct}%</span>
                                </div>
                                <div class="strength-bar">
                                    <div class="strength-bar-fill" style="width:${pct}%"></div>
                                </div>
                            </div>
                        </div>
                        <div class="campaign-card-footer">
                            <span class="campaign-card-date">📅 ${dateStr}</span>
                            <span class="campaign-card-action">View Details →</span>
                        </div>
                    </div>
                `;
            }).join('');

            Animations.staggerIn('.campaign-card', 80);
        } catch (error) {
            grid.innerHTML = `<div class="no-results" style="grid-column:1/-1;color:var(--blood-red)">Error loading campaigns. Please try again later.</div>`;
        }
    }

    stateSelect.addEventListener('change', () => {
        const state = stateSelect.value;
        if (state) {
            citySelect.disabled = false;
            const options = getCities(state).map(city => `<option value="${city}">${city}</option>`).join('');
            citySelect.innerHTML = '<option value="">All Cities</option>' + options;
        } else {
            citySelect.innerHTML = '<option value="">All Cities</option>';
            citySelect.disabled = true;
        }
        renderCampaigns();
    });

    citySelect.addEventListener('change', renderCampaigns);
    statusSelect.addEventListener('change', renderCampaigns);
    resetBtn.addEventListener('click', () => {
        stateSelect.value = '';
        citySelect.innerHTML = '<option value="">All Cities</option>';
        citySelect.disabled = true;
        statusSelect.value = '';
        renderCampaigns();
    });

    renderCampaigns();
    setTimeout(() => {
        Animations.initScrollAnimations();
        Animations.initRipples();
    }, 100);
}
