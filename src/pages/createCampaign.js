/* ================================================
   CREATE CAMPAIGN PAGE — Multi-step form
   ================================================ */
function renderCreateCampaignPage() {
    const states = getStates();
    const app = document.getElementById('app');

    app.innerHTML = `
        <div class="page-enter page-section">
            <a href="#/campaigns" class="back-link">← Back to Campaigns</a>
            <div class="section-header">
                <div class="section-tag">➕ New Campaign</div>
                <h2 class="section-title">Create a Blood Donation Campaign</h2>
                <p class="section-subtitle">Fill in the details below to set up your campaign</p>
            </div>

            <div class="form-container" style="max-width: 800px;">
                <div class="form-card">
                    <form id="create-campaign-form" novalidate>
                        <!-- Section 1: Basic Info -->
                        <div class="form-section">
                            <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:24px;color:var(--blood-light);font-size:1.3rem;">
                                1. Campaign Details
                            </h3>
                            <div class="form-group">
                                <label class="form-label">Campaign Name <span class="required">*</span></label>
                                <input type="text" id="camp-name" placeholder="e.g., Community Blood Drive 2026" required />
                                <div class="form-error" id="err-name">Please enter a campaign name</div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Organizer <span class="required">*</span></label>
                                <input type="text" id="camp-organizer" placeholder="e.g., Red Cross Society" required />
                                <div class="form-error" id="err-organizer">Please enter the organizer name</div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Description</label>
                                <textarea id="camp-description" rows="3" placeholder="Brief description of the campaign..."></textarea>
                            </div>
                        </div>

                        <hr style="border:none;border-top:1px solid var(--border-subtle);margin:32px 0;">

                        <!-- Section 2: Location -->
                        <div class="form-section">
                            <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:24px;color:var(--blood-light);font-size:1.3rem;">
                                2. Location & Schedule
                            </h3>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">State <span class="required">*</span></label>
                                    <select id="camp-state" required>
                                        <option value="">Select State</option>
                                        ${states.map(s => `<option value="${s}">${s}</option>`).join('')}
                                    </select>
                                    <div class="form-error" id="err-state">Please select a state</div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">City <span class="required">*</span></label>
                                    <select id="camp-city" disabled required>
                                        <option value="">Select City</option>
                                    </select>
                                    <div class="form-error" id="err-city">Please select a city</div>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Venue</label>
                                <input type="text" id="camp-venue" placeholder="e.g., City Hall, Block A" />
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Date <span class="required">*</span></label>
                                    <input type="date" id="camp-date" max="9999-12-31" required />
                                    <div class="form-error" id="err-date">Please select a date</div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Time</label>
                                    <div class="time-picker-custom" id="camp-time-picker">
                                        <select id="camp-time-hour" class="time-select">
                                            ${Array.from({ length: 12 }, (_, i) => i + 1).map(h => `<option value="${h}" ${h === 9 ? 'selected' : ''}>${String(h).padStart(2, '0')}</option>`).join('')}
                                        </select>
                                        <span class="time-separator">:</span>
                                        <select id="camp-time-minute" class="time-select">
                                            ${Array.from({ length: 12 }, (_, i) => i * 5).map(m => `<option value="${m}">${String(m).padStart(2, '0')}</option>`).join('')}
                                        </select>
                                        <div class="ampm-toggle" id="camp-ampm-toggle">
                                            <button type="button" class="ampm-btn active" data-period="AM">AM</button>
                                            <button type="button" class="ampm-btn" data-period="PM">PM</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr style="border:none;border-top:1px solid var(--border-subtle);margin:32px 0;">

                        <!-- Section 3: Goals -->
                        <div class="form-section">
                            <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:24px;color:var(--blood-light);font-size:1.3rem;">
                                3. Campaign Goals
                            </h3>

                            <div class="form-group">
                                <label class="form-label">Blood Groups Needed</label>
                                <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;" id="blood-group-checks">
                                    ${['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => `
                                        <label style="display:flex;align-items:center;gap:6px;padding:8px 14px;background:var(--bg-glass);border:1px solid var(--border-subtle);border-radius:var(--radius-full);cursor:pointer;font-size:0.85rem;transition:all 0.2s ease;">
                                            <input type="checkbox" value="${g}" name="bloodGroups" style="width:auto;accent-color:var(--blood-red);" />
                                            ${g}
                                        </label>
                                    `).join('')}
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Campaign Status</label>
                                <select id="camp-status">
                                    <option value="upcoming">Upcoming</option>
                                    <option value="active">Active</option>
                                </select>
                            </div>
                            
                            <div class="form-actions" style="margin-top: 40px; text-align: center;">
                                <button type="submit" class="btn btn-primary btn-lg" id="create-submit-btn" style="width: 100%; max-width: 300px;">
                                    🩸 Create Campaign
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    // State → City cascading
    const stateSelect = document.getElementById('camp-state');
    const citySelect = document.getElementById('camp-city');

    stateSelect.addEventListener('change', () => {
        const state = stateSelect.value;
        if (state) {
            citySelect.disabled = false;
            const options = getCities(state).map(city => `<option value="${city}">${city}</option>`).join('');
            citySelect.innerHTML = '<option value="">Select City</option>' + options;
        } else {
            citySelect.innerHTML = '<option value="">Select City</option>';
            citySelect.disabled = true;
        }
    });

    // Set min date to today and prevent > 4-digit years
    const dateInput = document.getElementById('camp-date');
    dateInput.min = new Date().toISOString().split('T')[0];
    dateInput.addEventListener('input', (e) => {
        if (e.target.value.split('-')[0].length > 4) {
            e.target.value = e.target.value.split('-').map((v, i) => i === 0 ? v.slice(0, 4) : v).join('-');
        }
    });

    // AM/PM toggle
    document.querySelectorAll('#camp-ampm-toggle .ampm-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#camp-ampm-toggle .ampm-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Fetch session and organizer info to pre-fill organizer name
    Store.getSession().then(async (session) => {
        if (session && session.user) {
            const email = session.user.email;
            window.currentCreatorEmail = email;

            try {
                // Fetch org name from the organizer_requests table
                const orgRequest = await Store.getOrganizerRequestByEmail(email);
                // The form stores it as 'organization' field
                const orgName = orgRequest?.organization || orgRequest?.org_name || '';
                const input = document.getElementById('camp-organizer');
                if (orgName && input && !input.value) {
                    input.value = orgName;
                } else if (!orgName) {
                    // Final fallback to user metadata
                    const meta = session.user.user_metadata || {};
                    const metaName = meta.organization || meta.org_name || meta.full_name || '';
                    if (metaName && input && !input.value) input.value = metaName;
                }
            } catch (err) {
                console.warn("Failed to pre-fill organizer name:", err);
            }
        }
    });

    // Form submission
    document.getElementById('create-campaign-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = document.getElementById('create-submit-btn');
        const originalBtnText = submitBtn.innerHTML;

        const name = document.getElementById('camp-name').value.trim();
        const organizer = document.getElementById('camp-organizer').value.trim();
        const state = stateSelect.value;
        const city = citySelect.value;
        const date = dateInput.value;
        const goal = 100; // Default goal

        // Validate
        let valid = true;
        if (!name) { showError('err-name', 'camp-name'); valid = false; }
        if (!organizer) { showError('err-organizer', 'camp-organizer'); valid = false; }
        if (!state) { showError('err-state', 'camp-state'); valid = false; }
        if (!city) { showError('err-city', 'camp-city'); valid = false; }
        if (!date) { showError('err-date', 'camp-date'); valid = false; }


        if (!valid) return;

        submitBtn.disabled = true;
        submitBtn.innerHTML = '⌛ Creating...';

        try {
            const bloodGroups = Array.from(document.querySelectorAll('[name="bloodGroups"]:checked')).map(cb => cb.value);

            const campaign = await Store.addCampaign({
                name,
                organizer,
                creator_email: window.currentCreatorEmail || null,
                description: document.getElementById('camp-description').value.trim(),
                state,
                city,
                venue: document.getElementById('camp-venue').value.trim(),
                date,
                time: (() => {
                    const h = parseInt(document.getElementById('camp-time-hour').value, 10);
                    const m = parseInt(document.getElementById('camp-time-minute').value, 10);
                    const period = document.querySelector('#camp-ampm-toggle .ampm-btn.active').dataset.period;
                    let h24 = h;
                    if (period === 'AM' && h === 12) h24 = 0;
                    else if (period === 'PM' && h !== 12) h24 = h + 12;
                    return `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
                })(),
                goal,
                blood_groups_needed: bloodGroups.length ? bloodGroups : ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
                status: document.getElementById('camp-status').value
            });

            showSuccess('Campaign Created!', 'Your campaign is live and ready for donors.', campaign.id);
        } catch (error) {
            console.error(error);
            alert('Failed to create campaign. Please try again.');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    });

    Animations.initRipples();
}

// Step navigation removed for single-page flow

function showError(errId, inputId) {
    const err = document.getElementById(errId);
    const input = document.getElementById(inputId);
    if (err) err.classList.add('visible');
    if (input) input.classList.add('input-error');
    setTimeout(() => {
        if (err) err.classList.remove('visible');
        if (input) input.classList.remove('input-error');
    }, 3000);
}

function showSuccess(title, subtitle, campaignId) {
    const overlay = document.createElement('div');
    overlay.className = 'success-overlay';
    overlay.innerHTML = `
        <div class="success-content">
            <div class="success-icon">✨</div>
            <h2 class="success-title">${title}</h2>
            <p class="success-subtitle">${subtitle}</p>
            <div style="display:flex;gap:12px;justify-content:center">
                <a href="#/campaign/${campaignId}" class="btn btn-primary">View Campaign</a>
                <a href="#/campaigns" class="btn btn-secondary">All Campaigns</a>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    // Dynamic Confetti Splash
    for (let i = 0; i < 40; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = ['#e63946', '#ff4d5a', '#ffffff', '#ffd700'][Math.floor(Math.random() * 4)];
        confetti.style.width = Math.random() * 10 + 5 + 'px';
        confetti.style.height = confetti.style.width;
        confetti.style.animation = `confetti-fall ${Math.random() * 2 + 1}s ease-out forwards`;
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 3000);
    }

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.remove();
    });
}
