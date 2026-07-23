/* ================================================
   CAMPAIGN DETAIL PAGE — with Campaign Day Management
   ================================================ */

// Campaign day state
let campaignDayState = 'idle'; // idle | started | ended | submitted
let editedDonors = {};

async function renderCampaignDetailPage(id) {
    const app = document.getElementById('app');
    app.innerHTML = '<div class="loading-spinner" style="text-align:center;padding:100px">🩸 Loading campaign details...</div>';

    try {
        const campaign = await Store.getCampaign(id);

        if (!campaign) {
            app.innerHTML = `
                <div class="page-enter page-section">
                    <div class="no-results">
                        <div class="no-results-icon">😔</div>
                        <div class="no-results-text">Campaign not found</div>
                        <a href="#/campaigns" class="btn btn-primary btn-sm" style="margin-top:16px">Browse Campaigns</a>
                    </div>
                </div>
            `;
            return;
        }

        const donors = await Store.getDonorsByCampaign(id);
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

        const enrolled = donors.length;
        const goal = campaign.goal || 100;
        const pct = Math.min(Math.round((enrolled / goal) * 100), 100);
        const userEnrolled = user && donors.some(d => d.email && d.email.toLowerCase() === user.email.toLowerCase());
        const dateStr = campaign.date ? new Date(campaign.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'TBD';

        // Check if today is campaign day (use LOCAL date, not UTC)
        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const isCampaignDay = campaign.date === today;
        const isPastCampaign = campaign.date && campaign.date < today;

        // Restore state: localStorage first (reliable), then DB field (best effort)
        const savedState = localStorage.getItem('campaignDayState_' + id);
        if (savedState) {
            campaignDayState = savedState;
        } else if (campaign.campaign_day_status) {
            campaignDayState = campaign.campaign_day_status;
        } else {
            campaignDayState = 'idle';
        }

        // Blood group distribution
        const bgDist = {};
        donors.forEach(d => {
            const g = d.blood_group || 'Unknown';
            bgDist[g] = (bgDist[g] || 0) + 1;
        });

        // Build the Campaign Day Controls (only for organizers)
        let campaignDayControls = '';
        const existingFeedback = await Store.getCampaignFeedback(id);
        if (isOrganizer) {
            campaignDayControls = buildCampaignDayControls(campaign, isCampaignDay, isPastCampaign, existingFeedback);
        }

        // Build Donors Section
        let donorsSection = '';
        if (isOrganizer) {
            donorsSection = buildOrganizerDonorsSection(donors, campaign);
        } else {
            donorsSection = `
                <div class="glass-card-static" style="text-align:center;padding:40px 20px;">
                    <div style="font-size:2rem;margin-bottom:12px;">🔒</div>
                    <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:8px;color:var(--text-primary)">Donor Privacy</h3>
                    <p style="color:var(--text-secondary);max-width:400px;margin:0 auto;line-height:1.6">To protect donor privacy, the list of enrolled donors is only visible to campaign organizers.</p>
                </div>
            `;
        }

        app.innerHTML = `
            <div class="page-enter page-section">
                <a href="#/campaigns" class="back-link">← Back to Campaigns</a>

                <!-- Header -->
                <div class="campaign-detail-header animate-on-scroll">
                    <div class="campaign-status ${Store.getCampaignStatus(campaign)}" style="font-size:0.75rem">${Store.getCampaignStatus(campaign)}</div>
                    <h1 class="detail-title">${campaign.name}</h1>
                    <p style="color:var(--text-secondary);margin-top:8px;max-width:600px">${campaign.description || ''}</p>
                    <div class="detail-meta-row">
                        <div class="detail-meta-item">
                            <div class="detail-meta-icon">📍</div>
                            <div>
                                <div style="font-weight:600;color:var(--text-primary)">${campaign.city}, ${campaign.state}</div>
                                <div style="font-size:0.8rem">${campaign.venue || ''}</div>
                            </div>
                        </div>
                        <div class="detail-meta-item">
                            <div class="detail-meta-icon">📅</div>
                            <div>
                                <div style="font-weight:600;color:var(--text-primary)">${dateStr}</div>
                                <div style="font-size:0.8rem">
                                    ${campaign.time ? (() => {
                const [h, m] = campaign.time.split(':');
                const hInt = parseInt(h, 10);
                const ampm = hInt >= 12 ? 'PM' : 'AM';
                const h12 = hInt % 12 || 12;
                return `${h12}:${m} ${ampm}`;
            })() : ''}
                                </div>
                            </div>
                        </div>
                        <div class="detail-meta-item">
                            <div class="detail-meta-icon">🏥</div>
                            <div>
                                <div style="font-weight:600;color:var(--text-primary)">${campaign.organizer || 'Community'}</div>
                                <div style="font-size:0.8rem">Organizer</div>
                            </div>
                        </div>
                        <div class="detail-meta-item">
                            <div class="detail-meta-icon">🩸</div>
                            <div>
                                <div style="font-weight:600;color:var(--text-primary)">${campaign.blood_groups_needed && campaign.blood_groups_needed.length > 0 ? campaign.blood_groups_needed.join(', ') : 'Any'}</div>
                                <div style="font-size:0.8rem">Blood Groups Needed</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Stats Grid -->
                <div class="detail-stats-grid">
                    <div class="detail-stat-card animate-on-scroll stagger-1">
                        <div class="detail-stat-number" data-count="${enrolled}" data-format="comma">0</div>
                        <div class="detail-stat-label">Donors Enrolled</div>
                    </div>
                    <div class="detail-stat-card animate-on-scroll stagger-2">
                        <div class="detail-stat-number" data-count="${goal}" data-format="comma">0</div>
                        <div class="detail-stat-label">Goal</div>
                    </div>
                    <div class="detail-stat-card animate-on-scroll stagger-3">
                        <div class="detail-stat-number" data-count="${enrolled * 3}" data-format="comma">0</div>
                        <div class="detail-stat-label">Lives Impacted</div>
                    </div>
                    <div class="detail-stat-card animate-on-scroll stagger-4">
                        <div class="detail-stat-number">${pct}%</div>
                        <div class="detail-stat-label">Strength</div>
                    </div>
                </div>

                <!-- Strength Gauge & Blood Group Dist -->
                <div style="display:grid;grid-template-columns:1fr 2fr;gap:24px;margin-bottom:32px">
                    <div class="glass-card-static" style="text-align:center">
                        <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:16px;font-size:1.1rem;">Campaign Strength</h3>
                        <div class="strength-gauge">
                            <div class="gauge-ring">
                                <canvas id="gauge-canvas"></canvas>
                                <div class="gauge-center">
                                    <div class="gauge-percent">${pct}%</div>
                                    <div class="gauge-label">${enrolled}/${goal}</div>
                                </div>
                            </div>
                        </div>
                        ${(campaign.status === 'completed' || campaign.status === 'ended' || campaign.status === 'submitted' || isPastCampaign) ? `
                            <div style="margin-top:20px; padding:16px; border-radius:14px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); color:var(--text-muted); font-weight:700;">
                                🔒 Enrollment Closed
                            </div>
                        ` : (userEnrolled ? `
                            <div style="margin-top:20px; padding:16px; border-radius:14px; background:rgba(74, 222, 128, 0.1); border:1px solid rgba(74, 222, 128, 0.3); color:#4ade80; font-weight:700;">
                                ✅ Already Enrolled
                            </div>
                        ` : `
                            <a href="#/enroll/${id}" class="btn btn-primary btn-lg" style="margin-top:20px; width:100%">
                                🩸 Enroll Now
                            </a>
                        `)}
                    </div>
                    <div class="glass-card-static">
                        <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:16px;font-size:1.1rem;">Blood Group Distribution</h3>
                        <div class="chart-canvas-container">
                            <canvas id="bg-dist-chart"></canvas>
                        </div>
                    </div>
                </div>

                <!-- Campaign Day Controls -->
                ${campaignDayControls}

                <!-- Donors Section -->
                ${donorsSection}

                <!-- FEEDBACK MODAL -->
                <div id="feedback-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(20px);z-index:3000;align-items:center;justify-content:center;padding:20px;overflow-y:auto;">
                    <div class="glass-card" style="max-width:500px;width:100%;padding:40px;position:relative;animation:scaleIn 0.3s ease;margin:auto;">
                        <button onclick="closeFeedbackModal()" style="position:absolute;top:15px;right:20px;font-size:1.5rem;color:var(--text-muted);background:none;border:none;cursor:pointer;">&times;</button>
                        
                        <div style="text-align:center;margin-bottom:24px;">
                            <div style="font-size:3rem;margin-bottom:12px;">📊</div>
                            <h3 style="font-family:var(--font-display);font-weight:700;color:var(--blood-light);font-size:1.6rem;">Campaign Feedback</h3>
                            <p style="color:var(--text-secondary);">Your feedback helps us improve future campaigns.</p>
                        </div>

                        <form id="feedback-form" style="display:flex;flex-direction:column;gap:20px;">
                            <div class="form-group">
                                <label style="display:block;margin-bottom:8px;font-weight:600;">Overall Rating <span style="color:var(--blood-red)">*</span></label>
                                <div style="display:flex;justify-content:space-between;gap:10px;">
                                    ${[1, 2, 3, 4, 5].map(i => `
                                        <label style="flex:1;text-align:center;cursor:pointer;">
                                            <input type="radio" name="feedback-rating" value="${i}" required style="display:none;" onchange="updateRatingUI(this.value)" />
                                            <div class="rating-star" data-value="${i}" style="font-size:1.5rem;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);padding:10px;border-radius:12px;transition:all 0.2s ease;">⭐</div>
                                        </label>
                                    `).join('')}
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Campaign Success level <span style="color:var(--blood-red)">*</span></label>
                                <select id="feedback-success" required>
                                    <option value="">Select Level</option>
                                    <option value="highly-successful">Highly Successful</option>
                                    <option value="successful">Successful</option>
                                    <option value="average">Average / Satisfactory</option>
                                    <option value="below-expectations">Below Expectations</option>
                                </select>
                            </div>

                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                                <div class="form-group">
                                    <label>Donors Attended <span style="font-size:0.75rem;color:var(--text-muted);font-weight:normal">(Auto-calculated)</span></label>
                                    <input type="number" id="feedback-donors" min="0" placeholder="e.g. 45" readonly style="background:rgba(0,0,0,0.2); cursor:not-allowed;" />
                                </div>
                                <div class="form-group">
                                    <label>Units Collected <span style="font-size:0.75rem;color:var(--text-muted);font-weight:normal">(Auto-calculated)</span></label>
                                    <input type="number" id="feedback-units" min="0" placeholder="e.g. 40" readonly style="background:rgba(0,0,0,0.2); cursor:not-allowed;" />
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Key Challenges</label>
                                <textarea id="feedback-challenges" rows="2" placeholder="Was anything difficult?"></textarea>
                            </div>

                            <div class="form-group">
                                <label>Suggestions for Admin</label>
                                <textarea id="feedback-suggestions" rows="2" placeholder="How can we help you better?"></textarea>
                            </div>

                            <button type="submit" class="btn btn-primary btn-lg" style="width:100%;margin-top:10px;background:linear-gradient(135deg, var(--blood-light), var(--blood-red))">
                                🚀 Submit Feedback
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        `;

        // Draw charts
        setTimeout(() => {
            Charts.drawGaugeRing(document.getElementById('gauge-canvas'), enrolled, goal);

            const bgLabels = Object.keys(bgDist);
            const bgValues = Object.values(bgDist);
            if (bgLabels.length > 0) {
                Charts.drawDonutChart(document.getElementById('bg-dist-chart'), {
                    labels: bgLabels,
                    values: bgValues
                });
            }

            Animations.initScrollAnimations();
            Animations.initRipples();
        }, 150);

        // Attach campaign day event listeners
        if (isOrganizer) {
            attachCampaignDayListeners(id, campaign, donors);
        }

    } catch (error) {
        console.error("Error loading campaign details:", error);
        app.innerHTML = `<div class="no-results">Error loading campaign details.</div>`;
    }
}

/* ================================================
   CAMPAIGN DAY CONTROLS — Premium UI Buttons
   ================================================ */
function buildCampaignDayControls(campaign, isCampaignDay, isPastCampaign, existingFeedback) {
    const canStart = (isCampaignDay || isPastCampaign) && campaignDayState === 'idle';
    const isStarted = campaignDayState === 'started';
    const isEnded = campaignDayState === 'ended';
    const isSubmitted = campaignDayState === 'submitted' || campaign.status === 'completed';

    if (isSubmitted) {
        if (existingFeedback) {
            return `
                <div class="glass-card-static" style="margin-bottom:32px;text-align:center;padding:40px;position:relative;background:rgba(255, 183, 0, 0.05);border-color:rgba(255, 183, 0, 0.2);">
                    <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,rgba(255,183,0,0.2),rgba(255,183,0,0.05));display:flex;align-items:center;justify-content:center;margin:0 auto 20px;font-size:2.5rem;">⭐</div>
                    <h3 style="font-family:var(--font-display);font-weight:700;color:#ffb700;font-size:1.4rem;margin-bottom:8px;">Feedback Received</h3>
                    <p style="color:var(--text-secondary);max-width:400px;margin:0 auto;">Thank you for conducting this campaign. Your insights have been permanently recorded and sent to the administration team.</p>
                </div>
            `;
        }

        return `
            <div class="glass-card-static" style="margin-bottom:32px;text-align:center;padding:40px;position:relative;">
                <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,rgba(74,222,128,0.2),rgba(74,222,128,0.05));display:flex;align-items:center;justify-content:center;margin:0 auto 20px;font-size:2.5rem;">✅</div>
                <h3 style="font-family:var(--font-display);font-weight:700;color:#4ade80;font-size:1.4rem;margin-bottom:8px;">Campaign Records Submitted</h3>
                <p style="color:var(--text-secondary);max-width:400px;margin:0 auto;margin-bottom:20px;">All donor records have been finalized and submitted to the admin for review.</p>
                <button class="btn btn-secondary" onclick="openFeedbackModal('${campaign.id}')">
                    📝 View / Provide Feedback
                </button>
            </div>
        `;
    }

    return `
        <div class="glass-card-static" style="margin-bottom:32px;padding:32px;position:relative;" id="campaign-day-panel">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">
                <div>
                    <h3 style="font-family:var(--font-display);font-weight:700;font-size:1.2rem;margin-bottom:4px;">
                        🏥 Campaign Day Management
                    </h3>
                    <p style="color:var(--text-secondary);font-size:0.85rem;">
                        ${campaignDayState === 'idle' ? (canStart ? 'Ready to begin! Start the campaign to manage donors.' : 'This button activates on the campaign date.') : ''}
                        ${isStarted ? '🟢 Campaign is LIVE — Edit donor details, mark attendance, and record units below.' : ''}
                        ${isEnded ? '⏹️ Campaign ended — Review and submit your records.' : ''}
                        ${isSubmitted ? '✅ Records submitted.' : ''}
                    </p>
                </div>
                <div style="display:flex;gap:12px;align-items:center;" id="campaign-day-buttons">
                    ${campaignDayState === 'idle' ? `
                        <button id="btn-start-campaign" class="btn btn-lg" ${!canStart ? 'disabled' : ''} style="
                            background: ${canStart ? 'linear-gradient(135deg, #00c853, #00e676)' : 'rgba(255,255,255,0.05)'};
                            color: ${canStart ? '#000' : 'var(--text-muted)'};
                            border: none;
                            padding: 14px 32px;
                            font-size: 1rem;
                            font-weight: 700;
                            border-radius: 14px;
                            cursor: ${canStart ? 'pointer' : 'not-allowed'};
                            box-shadow: ${canStart ? '0 0 30px rgba(0, 200, 83, 0.3), 0 4px 15px rgba(0, 200, 83, 0.2)' : 'none'};
                            transition: all 0.3s ease;
                            letter-spacing: 0.5px;
                        ">
                            ▶️ Start Campaign
                        </button>
                    ` : ''}

                    ${isStarted ? `
                        <button id="btn-end-campaign" class="btn btn-lg" style="
                            background: linear-gradient(135deg, #ff4444, #cc0000);
                            color: white;
                            border: none;
                            padding: 14px 32px;
                            font-size: 1rem;
                            font-weight: 700;
                            border-radius: 14px;
                            cursor: pointer;
                            box-shadow: 0 0 30px rgba(255, 68, 68, 0.3), 0 4px 15px rgba(255, 68, 68, 0.2);
                            transition: all 0.3s ease;
                            letter-spacing: 0.5px;
                        ">
                            ⏹️ End Campaign
                        </button>
                    ` : ''}

                    ${isEnded ? `
                        <button id="btn-submit-records" class="btn btn-lg" style="
                            background: linear-gradient(135deg, #6366f1, #8b5cf6);
                            border: none;
                            padding: 14px 36px;
                            font-size: 1.05rem;
                            font-weight: 700;
                            border-radius: 14px;
                            cursor: pointer;
                            box-shadow: 0 0 30px rgba(99, 102, 241, 0.3), 0 4px 15px rgba(139, 92, 246, 0.2);
                            transition: all 0.3s ease;
                            letter-spacing: 0.5px;
                            animation: pulse-glow 2s ease-in-out infinite;
                        ">
                            📤 Submit Records
                        </button>
                    ` : ''}
                </div>
            </div>

            <div style="display:flex;gap:24px;margin-top:16px;">
                <div style="display:flex;align-items:center;gap:8px;">
                    <div style="width:10px;height:10px;border-radius:50%;background:${campaignDayState !== 'idle' ? '#4ade80' : 'rgba(255,255,255,0.1)'};${campaignDayState !== 'idle' ? 'box-shadow: 0 0 8px rgba(74,222,128,0.5);' : ''}"></div>
                    <span style="font-size:0.8rem;color:var(--text-muted);">Start</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <div style="width:10px;height:10px;border-radius:50%;background:${isEnded || isSubmitted ? '#f59e0b' : 'rgba(255,255,255,0.1)'};${isEnded || isSubmitted ? 'box-shadow: 0 0 8px rgba(245,158,11,0.5);' : ''}"></div>
                    <span style="font-size:0.8rem;color:var(--text-muted);">End</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <div style="width:10px;height:10px;border-radius:50%;background:${isSubmitted ? '#6366f1' : 'rgba(255,255,255,0.1)'};${isSubmitted ? 'box-shadow: 0 0 8px rgba(99,102,241,0.5);' : ''}"></div>
                    <span style="font-size:0.8rem;color:var(--text-muted);">Submitted</span>
                </div>
            </div>
        </div>
    `;
}

/* ================================================
   ORGANIZER DONORS SECTION — Editable Table
   ================================================ */
function buildOrganizerDonorsSection(donors, campaign) {
    const isStarted = campaignDayState === 'started';
    const isEditable = isStarted; // Only editable during started state

    if (donors.length === 0) {
        return `
            <div class="glass-card-static animate-on-scroll">
                <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:20px;font-size:1.1rem;">
                    Enrolled Donors (0)
                </h3>
                <div class="no-results">
                    <div class="no-results-icon">📋</div>
                    <div class="no-results-text">No donors enrolled yet</div>
                </div>
            </div>
        `;
    }

    return `
    <div class="glass-card-static animate-on-scroll" >
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
                <h3 style="font-family:var(--font-display);font-weight:700;font-size:1.1rem;margin:0;">
                    Enrolled Donors (${donors.length})
                </h3>
                ${isEditable ? '<span style="color:#4ade80;font-size:0.8rem;font-weight:600;">✏️ EDIT MODE ACTIVE</span>' : ''}
            </div>
            <div class="donors-table-container">
                <table class="donors-table" id="campaign-donors-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Name</th>
                            <th>Age</th>
                            <th>Blood Group</th>
                            <th>Gender</th>
                            ${isEditable || campaignDayState === 'ended' || campaignDayState === 'submitted' ? '<th>Weight</th><th>Hb</th>' : ''}
                            <th>Phone</th>
                            ${isEditable || campaignDayState === 'ended' || campaignDayState === 'submitted' ? '<th>Present</th><th>Units</th>' : ''}
                            ${isEditable ? '<th>Actions</th>' : ''}
                        </tr>
                    </thead>
                    <tbody>
                        ${donors.map((d, i) => {
        const present = d.is_present !== undefined ? d.is_present : true;
        const units = d.units_collected || 0;
        return `
                            <tr class="donor-row" data-donor-id="${d.id}" style="${!present && (campaignDayState !== 'idle') ? 'opacity:0.5;' : ''}">
                                <td>${i + 1}</td>
                                <td style="font-weight:600" id="donor-name-${d.id}">${d.full_name}</td>
                                <td id="donor-age-${d.id}">${d.age}</td>
                                <td><span class="blood-group-badge" id="donor-bg-${d.id}">${d.blood_group}</span></td>
                                <td id="donor-gender-${d.id}">${d.gender || '-'}</td>
                                ${isEditable || campaignDayState === 'ended' || campaignDayState === 'submitted' ? `
                                    <td id="donor-weight-${d.id}" style="font-weight:600;color:var(--text-secondary)">${d.weight || '-'}</td>
                                    <td id="donor-hb-${d.id}" style="font-weight:700;color:var(--blood-light)">${d.hemoglobin || '-'}</td>
                                ` : ''}
                                <td id="donor-phone-${d.id}" style="font-size:0.85rem">${d.phone || '-'}</td>
                                ${isEditable || campaignDayState === 'ended' || campaignDayState === 'submitted' ? `
                                    <td>
                                        ${isEditable ? `
                                            <label style="cursor:pointer;display:flex;align-items:center;justify-content:center;">
                                                <input type="checkbox" class="donor-present-check" data-donor-id="${d.id}" ${present ? 'checked' : ''} style="width:20px;height:20px;accent-color:#4ade80;cursor:pointer;" onchange="handlePresenceToggle('${d.id}', this.checked)" />
                                            </label>
                                        ` : `
                                            <span style="font-size:1.1rem;">${present ? '✅' : '❌'}</span>
                                        `}
                                    </td>
                                    <td>
                                        ${isEditable ? `
                                            <input type="number" class="donor-units-input" data-donor-id="${d.id}" value="${units}" min="0" max="5" style="width:60px;padding:6px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.05);color:white;text-align:center;font-weight:600;" onchange="handleUnitsChange('${d.id}', this.value)" />
                                        ` : `
                                            <span style="font-weight:700;color:var(--blood-light);">${units}</span>
                                        `}
                                    </td>
                                ` : ''}
                                ${isEditable ? `
                                    <td>
                                        <button class="btn btn-sm" onclick="openEditDonorModal('${d.id}')" style="padding:6px 12px;font-size:0.75rem;background:rgba(99,102,241,0.1);color:#818cf8;border:1px solid rgba(99,102,241,0.2);border-radius:8px;">
                                            ✏️ Edit
                                        </button>
                                    </td>
                                ` : ''}
                            </tr>
                        `}).join('')}
                    </tbody>
                </table>
            </div>
            ${donors.length > 50 ? `<p style="text-align:center;color:var(--text-muted);margin-top:12px;">Showing 50 of ${donors.length} donors</p>` : ''}
        </div >

        <!--EDIT DONOR MODAL-->
    <div id="edit-donor-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(20px);z-index:2000;align-items:center;justify-content:center;padding:20px;overflow-y:auto;">
        <div class="glass-card" style="max-width:560px;width:100%;padding:36px;position:relative;animation:scaleIn 0.3s ease;margin:auto;">
            <button onclick="closeEditDonorModal()" style="position:absolute;top:15px;right:20px;font-size:1.5rem;color:var(--text-muted);background:none;border:none;cursor:pointer;">&times;</button>
            <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:24px;color:var(--blood-light);">✏️ Edit Donor Details</h3>
            <form id="edit-donor-form" style="display:flex;flex-direction:column;gap:16px;">
                <input type="hidden" id="edit-donor-id" />

                <!-- Section 1: Personal Info -->
                <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:1.5px;color:var(--blood-light);font-weight:700;margin-bottom:4px;">👤 Personal Information</div>
                <div class="form-group">
                    <label>Full Name</label>
                    <input type="text" id="edit-donor-name" required />
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                    <div class="form-group">
                        <label>Age</label>
                        <input type="number" id="edit-donor-age" min="16" max="65" required />
                    </div>
                    <div class="form-group">
                        <label>Gender</label>
                        <select id="edit-donor-gender">
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                    <div class="form-group">
                        <label>Blood Group</label>
                        <select id="edit-donor-blood-group">
                            ${['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => `<option value="${g}">${g}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Weight (kg)</label>
                        <input type="number" id="edit-donor-weight" min="30" max="200" placeholder="e.g., 60" />
                    </div>
                </div>

                <!-- Section 2: Contact -->
                <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:1.5px;color:var(--blood-light);font-weight:700;margin-top:8px;margin-bottom:4px;">📞 Contact</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                    <div class="form-group">
                        <label>Phone</label>
                        <input type="tel" id="edit-donor-phone" />
                    </div>
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" id="edit-donor-email" />
                    </div>
                </div>
                <div class="form-group">
                    <label>Emergency Contact</label>
                    <input type="tel" id="edit-donor-emergency" placeholder="+91 98765 43210" />
                </div>

                <!-- Section 3: Medical -->
                <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:1.5px;color:var(--blood-light);font-weight:700;margin-top:8px;margin-bottom:4px;">🏥 Medical Information</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                    <div class="form-group">
                        <label>Last Donation Date</label>
                        <input type="date" id="edit-donor-last-donation" />
                    </div>
                    <div class="form-group">
                        <label>Hemoglobin (g/dL)</label>
                        <input type="number" id="edit-donor-hemoglobin" step="0.1" min="7" max="20" placeholder="e.g., 13.5" />
                    </div>
                </div>
                <div class="form-group">
                    <label>Medical Conditions</label>
                    <textarea id="edit-donor-medical" rows="2" placeholder="List any conditions, allergies, or medications..."></textarea>
                </div>

                <button type="submit" class="btn btn-primary btn-lg" style="width:100%;margin-top:8px;">
                    💾 Save Changes
                </button>
            </form>
        </div>
    </div>
`;
}

/* ================================================
   EVENT LISTENERS — Campaign Day Actions
   ================================================ */
function attachCampaignDayListeners(campaignId, campaign, donors) {
    // START CAMPAIGN
    const startBtn = document.getElementById('btn-start-campaign');
    if (startBtn) {
        startBtn.addEventListener('click', async () => {
            if (!confirm('Are you ready to start the campaign? You will be able to edit donor details, mark attendance, and record blood units.')) return;
            campaignDayState = 'started';
            localStorage.setItem('campaignDayState_' + campaignId, 'started');
            // Try to save state to DB (ignore if column missing)
            try { await Store.updateCampaign(campaignId, { campaign_day_status: 'started' }); } catch (e) { console.warn(e); }
            renderCampaignDetailPage(campaignId);
        });
    }

    // END CAMPAIGN
    const endBtn = document.getElementById('btn-end-campaign');
    if (endBtn) {
        endBtn.addEventListener('click', async () => {
            if (!confirm('Are you sure you want to end the campaign? You can still submit the records after this.')) return;

            // Save all currently edited donors
            await saveAllEditedDonors();

            campaignDayState = 'ended';
            localStorage.setItem('campaignDayState_' + campaignId, 'ended');
            try { await Store.updateCampaign(campaignId, { campaign_day_status: 'ended' }); } catch (e) { console.warn(e); }

            // SHOW FEEDBACK MODAL
            openFeedbackModal(campaignId, donors);

            renderCampaignDetailPage(campaignId);
        });
    }

    // SUBMIT RECORDS
    const submitBtn = document.getElementById('btn-submit-records');
    if (submitBtn) {
        submitBtn.addEventListener('click', async () => {
            if (!confirm('Submit all records to the admin? This action is final.')) return;

            submitBtn.disabled = true;
            submitBtn.innerHTML = '⌛ Submitting...';

            // Save any remaining edits
            await saveAllEditedDonors();

            campaignDayState = 'submitted';
            localStorage.setItem('campaignDayState_' + campaignId, 'submitted');
            try {
                await Store.updateCampaign(campaignId, {
                    campaign_day_status: 'submitted',
                    status: 'completed'
                });
            } catch (e) { console.warn(e); }

            // SHOW FEEDBACK MODAL (if not already filled)
            openFeedbackModal(campaignId, donors);

            renderCampaignDetailPage(campaignId);
        });
    }

    const editForm = document.getElementById('edit-donor-form');
    if (editForm) {
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const donorId = document.getElementById('edit-donor-id').value;
            const updates = {
                full_name: document.getElementById('edit-donor-name').value.trim(),
                age: parseInt(document.getElementById('edit-donor-age').value, 10),
                gender: document.getElementById('edit-donor-gender').value,
                blood_group: document.getElementById('edit-donor-blood-group').value,
                weight: parseInt(document.getElementById('edit-donor-weight').value, 10) || null,
                phone: document.getElementById('edit-donor-phone').value.trim(),
                email: document.getElementById('edit-donor-email').value.trim(),
                emergency_contact: document.getElementById('edit-donor-emergency').value.trim(),
                last_donation: document.getElementById('edit-donor-last-donation').value || null,
                hemoglobin: parseFloat(document.getElementById('edit-donor-hemoglobin').value) || null,
                medical_conditions: document.getElementById('edit-donor-medical').value.trim()
            };

            console.log("Saving donor updates for ID:", donorId, updates);
            try {
                const result = await Store.updateDonor(donorId, updates);
                console.log("Save result:", result);

                if (result) {
                    alert('✅ Changes saved successfully!');
                    closeEditDonorModal();
                    renderCampaignDetailPage(campaignId);
                } else {
                    alert('⚠️ No changes were made. The record might not exist or the data matches the current record.');
                }
            } catch (err) {
                console.error("Save error:", err);
                alert('🚨 Critical Error: ' + err.message + '\n\nPlease copy this error and send it to support.');
            }
        });
    }

    // FEEDBACK FORM SUBMIT
    const feedbackForm = document.getElementById('feedback-form');
    if (feedbackForm) {
        feedbackForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = feedbackForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '⌛ Submitting...';

            const rating = feedbackForm.querySelector('input[name="feedback-rating"]:checked')?.value;
            const feedbackData = {
                rating: parseInt(rating, 10),
                success_level: document.getElementById('feedback-success').value,
                donors_attended: parseInt(document.getElementById('feedback-donors').value, 10),
                units_collected: parseInt(document.getElementById('feedback-units').value, 10),
                challenges: document.getElementById('feedback-challenges').value.trim(),
                suggestions: document.getElementById('feedback-suggestions').value.trim(),
                organizer_email: (await Store.getSession())?.user?.email
            };

            try {
                await Store.saveCampaignFeedback(campaignId, feedbackData);
                closeFeedbackModal();
                showFeedbackSuccess('Feedback Received!', 'Thank you for your valuable insights. Your feedback has been recorded.');
            } catch (err) {
                console.error("Feedback save error:", err);
                alert('❌ Failed to save feedback. Please try again.');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '🚀 Submit Feedback';
            }
        });
    }
}

function showFeedbackSuccess(title, subtitle) {
    const overlay = document.createElement('div');
    overlay.className = 'success-overlay';
    overlay.innerHTML = `
        <div class="success-content">
            <div class="success-icon" style="background: rgba(255, 183, 0, 0.1); color: #ffb700; border: 1px solid rgba(255, 183, 0, 0.2);">📝</div>
            <h2 class="success-title">${title}</h2>
            <p class="success-subtitle">${subtitle}</p>
            <div style="display:flex;gap:12px;justify-content:center">
                <button onclick="this.closest('.success-overlay').remove(); location.reload();" class="btn btn-primary" style="background: var(--blood-red); border: none;">Continue</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    // Dynamic Confetti Splash
    for (let i = 0; i < 40; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = ['#e63946', '#ffb700', '#ffffff', '#4ade80'][Math.floor(Math.random() * 4)];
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

/* ================================================
   HELPER FUNCTIONS — Edit, Presence, Units
   ================================================ */

// Store presence toggle in memory and save to DB
window.handlePresenceToggle = async function (donorId, isPresent) {
    try {
        await Store.updateDonor(donorId, { is_present: isPresent });
        // Visual feedback
        const row = document.querySelector(`tr[data-donor-id="${donorId}"]`);
        if (row) row.style.opacity = isPresent ? '1' : '0.5';
    } catch (e) {
        console.warn('Failed to update presence:', e);
        alert('❌ Failed to update presence: ' + e.message);
    }
};

// Store units change
window.handleUnitsChange = async function (donorId, units) {
    try {
        await Store.updateDonor(donorId, { units_collected: parseInt(units, 10) || 0 });
    } catch (e) {
        console.warn('Failed to update units:', e);
        alert('❌ Failed to update units: ' + e.message);
    }
};

// Open edit donor modal
window.openEditDonorModal = async function (donorId) {
    // Fetch fresh donor data
    const allDonors = await Store.getDonors();
    const donor = allDonors.find(d => d.id === donorId);
    if (!donor) return;

    document.getElementById('edit-donor-id').value = donorId;
    document.getElementById('edit-donor-name').value = donor.full_name || '';
    document.getElementById('edit-donor-age').value = donor.age || '';
    document.getElementById('edit-donor-gender').value = donor.gender || 'Male';
    document.getElementById('edit-donor-blood-group').value = donor.blood_group || 'O+';
    document.getElementById('edit-donor-weight').value = donor.weight || '';
    document.getElementById('edit-donor-phone').value = donor.phone || '';
    document.getElementById('edit-donor-email').value = donor.email || '';
    document.getElementById('edit-donor-emergency').value = donor.emergency_contact || '';
    document.getElementById('edit-donor-last-donation').value = donor.last_donation || '';
    document.getElementById('edit-donor-hemoglobin').value = donor.hemoglobin || '';
    document.getElementById('edit-donor-medical').value = donor.medical_conditions || '';

    const modal = document.getElementById('edit-donor-modal');
    modal.style.display = 'flex';
};

window.closeEditDonorModal = function () {
    document.getElementById('edit-donor-modal').style.display = 'none';
};

async function saveAllEditedDonors() {
    // Gather all presence checkboxes and units inputs
    const checks = document.querySelectorAll('.donor-present-check');
    const units = document.querySelectorAll('.donor-units-input');

    const promises = [];

    checks.forEach(cb => {
        const id = cb.dataset.donorId;
        promises.push(Store.updateDonor(id, { is_present: cb.checked }));
    });

    units.forEach(inp => {
        const id = inp.dataset.donorId;
        promises.push(Store.updateDonor(id, { units_collected: parseInt(inp.value, 10) || 0 }));
    });

    await Promise.allSettled(promises);
}

// ---- FEEDBACK MODAL HELPERS ----
window.openFeedbackModal = async function (campaignId, donors) {
    // Auto-calculate defaults
    if (donors) {
        const presentCount = donors.filter(d => d.is_present !== false).length;
        const totalUnits = donors.reduce((sum, d) => sum + (d.units_collected || 0), 0);

        const donorInput = document.getElementById('feedback-donors');
        const unitsInput = document.getElementById('feedback-units');
        if (donorInput) donorInput.value = presentCount;
        if (unitsInput) unitsInput.value = totalUnits;
    }

    // Check if feedback already exists to pre-fill
    try {
        const existing = await Store.getCampaignFeedback(campaignId);
        if (existing) {
            if (existing.rating) {
                const radio = document.querySelector(`input[name="feedback-rating"][value="${existing.rating}"]`);
                if (radio) {
                    radio.checked = true;
                    updateRatingUI(existing.rating);
                }
            }
            if (existing.success_level) document.getElementById('feedback-success').value = existing.success_level;
            if (existing.donors_attended) document.getElementById('feedback-donors').value = existing.donors_attended;
            if (existing.units_collected) document.getElementById('feedback-units').value = existing.units_collected;
            if (existing.challenges) document.getElementById('feedback-challenges').value = existing.challenges;
            if (existing.suggestions) document.getElementById('feedback-suggestions').value = existing.suggestions;
        }
    } catch (e) { }

    const modal = document.getElementById('feedback-modal');
    if (modal) modal.style.display = 'flex';
};

window.closeFeedbackModal = function () {
    const modal = document.getElementById('feedback-modal');
    if (modal) modal.style.display = 'none';
};

window.updateRatingUI = function (value) {
    const stars = document.querySelectorAll('.rating-star');
    stars.forEach(star => {
        const starVal = parseInt(star.dataset.value, 10);
        if (starVal <= value) {
            star.style.background = 'rgba(255, 183, 0, 0.2)';
            star.style.borderColor = 'rgba(255, 183, 0, 0.4)';
            star.style.transform = 'scale(1.1)';
        } else {
            star.style.background = 'rgba(255,255,255,0.05)';
            star.style.borderColor = 'rgba(255,255,255,0.1)';
            star.style.transform = 'scale(1)';
        }
    });
};

// Toggle expandable donor detail row
function toggleDonorDetail(idx) {
    const detailRow = document.getElementById('donor-detail-' + idx);
    const icon = document.getElementById('expand-icon-' + idx);
    if (!detailRow) return;

    if (detailRow.style.display === 'none') {
        detailRow.style.display = 'table-row';
        if (icon) icon.style.transform = 'rotate(180deg)';
    } else {
        detailRow.style.display = 'none';
        if (icon) icon.style.transform = 'rotate(0deg)';
    }
}
