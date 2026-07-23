/* ================================================
   ADMIN PAGE — Godlevel management
   ================================================ */

let isAdminAuthenticated = false;
window.generatedPasswords = {};
let lastRequestCount = null;

function playNotificationSound() {
    // Premium glass/ping sound
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3');
    audio.play().catch(e => console.log('Audio blocked. Wait for interaction.'));
}

async function requestNotificationPermission() {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
        renderAdminDashboard(); // Re-render to update UI
    }
}

// --- GLOBAL ACTIONS (Attached to window for standard HTML events) ---


window.clearDonorActivity = async (profileId, email) => {
    if (!confirm('Are you sure you want to completely remove this donor and clear their activity?')) return;

    try {
        const success = await Store.clearDonorActivity(profileId, email);
        if (success) {
            loadAdminData();
        } else {
            alert('Failed to clear donor record.');
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
};


async function renderAdminPage() {
    const app = document.getElementById('app');

    if (!isAdminAuthenticated) {
        renderAdminLogin();
        return;
    }

    renderAdminDashboard();
}

function renderAdminLogin() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="page-enter">
            <section class="hero" style="min-height: 100vh">
                <div class="hero-bg">
                    <canvas id="hero-particles"></canvas>
                    <div class="hero-glow"></div>
                </div>
                <div class="hero-content" style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;">
                    <div class="glass-card animate-scale-in" style="max-width: 400px; width: 100%; padding: 40px;">
                        <div class="hero-badge" style="margin-bottom: 20px;">
                            <span class="badge-dot"></span> Admin Access Only
                        </div>
                        <h1 class="hero-title" style="font-size: 2.5rem; margin-bottom: 10px;">Login</h1>
                        <p class="hero-subtitle" style="margin-bottom: 30px;">Enter the master password to access the HQ.</p>
                        
                        <div class="form-group" style="text-align: left; margin-bottom: 20px;">
                            <label style="display:block; margin-bottom: 8px; font-weight: 500; font-size: 0.9rem; color: var(--text-secondary);">Security Key</label>
                            <input type="password" id="admin-password" placeholder="••••••••" style="width: 100%;">
                        </div>
                        
                        <button id="admin-login-btn" class="btn btn-primary btn-lg" style="width: 100%;">
                            Unlock Dashboard 🔓
                        </button>
                        
                        <p id="login-error" style="color: var(--blood-light); margin-top: 15px; font-size: 0.85rem; display: none;">
                            Incorrect security key. Access denied.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    `;

    const passwordInput = document.getElementById('admin-password');
    const loginBtn = document.getElementById('admin-login-btn');
    const errorMsg = document.getElementById('login-error');

    const attemptLogin = () => {
        if (passwordInput.value === 'admin123') {
            isAdminAuthenticated = true;
            renderAdminDashboard();
        } else {
            errorMsg.style.display = 'block';
            passwordInput.style.borderColor = 'var(--blood-red)';
            Animations.shake(document.querySelector('.glass-card'));
        }
    };

    loginBtn.addEventListener('click', attemptLogin);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') attemptLogin();
    });

    setTimeout(() => {
        Animations.initParticles(document.getElementById('hero-particles'));
    }, 100);
}

async function renderAdminDashboard() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="page-enter">
            <section class="page-section">
                <div class="section-header">
                    <div class="section-tag">👑 Super Admin</div>
                    <h2 class="section-title">Central Command</h2>
                    <p class="section-subtitle">Manage all active campaigns and contributors from one interface. <span id="sync-status" style="margin-left: 10px; font-size: 0.75rem; color: #4ade80; opacity: 0.8; font-weight: 500;"><i class="fa-solid fa-cloud-check"></i> Live Sync Active</span></p>
                    <div style="margin-top: 20px; display: flex; gap: 10px;">
                        <button id="admin-logout-btn" class="btn btn-secondary btn-sm">
                            🚪 Logout Admin
                        </button>
                        ${Notification.permission !== 'granted' ? `
                        <button id="admin-notify-btn" class="btn btn-primary btn-sm" style="background: rgba(0, 128, 255, 0.1); color: var(--secondary-blue); border-color: rgba(0, 128, 255, 0.2);">
                            🔔 Enable Notifications
                        </button>
                        ` : `
                        <span style="font-size: 0.75rem; color: #4ade80; display: flex; align-items: center; gap: 5px; background: rgba(74, 222, 128, 0.05); padding: 4px 12px; border-radius: 20px; border: 1px solid rgba(74, 222, 128, 0.1);">
                            <i class="fa-solid fa-circle-check"></i> Notifications Active
                        </span>
                        `}
                    </div>
                </div>

                <div class="admin-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 40px;">
                    <!-- CAMPAIGNS MANAGEMENT -->
                    <div class="glass-card animate-on-scroll stagger-1">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
                            <h3 class="feature-title" style="margin: 0;">Campaigns</h3>
                            <span class="badge" id="campaign-count-badge">...</span>
                        </div>
                        <div id="admin-campaign-list" class="admin-list" style="max-height: 500px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px;">
                            <div class="loading-spinner">Loading campaigns...</div>
                        </div>
                    </div>

                    <!-- DONORS MANAGEMENT -->
                    <div class="glass-card animate-on-scroll stagger-2">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
                            <h3 class="feature-title" style="margin: 0;">Recent Donors</h3>
                            <span class="badge" id="donors-count-badge">...</span>
                        </div>
                        <div id="admin-donor-list" class="admin-list" style="max-height: 500px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px;">
                            <div class="loading-spinner">Loading donors...</div>
                        </div>
                    </div>

                    <!-- ORGANIZER MANAGEMENT (CREDENTIAL GENERATOR) -->
                    <div class="glass-card animate-on-scroll stagger-3" style="grid-column: span 2;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
                            <h3 class="feature-title" style="margin: 0;">🛡️ Organizer Management</h3>
                            <button id="btn-generate-fields" class="btn btn-secondary btn-sm">✨ Generate New</button>
                        </div>
                        
                        <div class="glass-card" style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); padding: 24px;">
                            <div style="display: grid; grid-template-columns: 1fr 1fr auto; gap: 20px; align-items: end;">
                                <div class="form-group">
                                    <label>Standard Email</label>
                                    <input type="email" id="gen-email" placeholder="org_xxxx@bloodline.com" readonly style="background: rgba(0,0,0,0.2);">
                                </div>
                                <div class="form-group">
                                    <label>Secure Password</label>
                                    <div style="position: relative;">
                                        <input type="text" id="gen-password" placeholder="••••••••" readonly style="background: rgba(0,0,0,0.2);">
                                        <button id="btn-copy-creds" title="Copy Credentials" style="position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-muted);"><i class="fa-regular fa-copy"></i></button>
                                    </div>
                                </div>
                                <button id="btn-create-org" class="btn btn-primary" style="height: 48px; min-width: 200px;">🚀 Create Account</button>
                            </div>
                            <div id="gen-status" style="margin-top: 12px; font-size: 0.85rem; display: none;"></div>

                            <!-- SHARING SECTION (NEW) -->
                            <div id="share-creds-section" style="margin-top: 20px; display: none; padding: 16px; background: rgba(74, 222, 128, 0.05); border: 1px solid rgba(74, 222, 128, 0.1); border-radius: 12px; animation: slideInUp 0.4s ease;">
                                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
                                    <span style="font-size: 1.2rem;">📤</span>
                                    <h4 style="margin: 0; font-size: 0.95rem; color: #4ade80;">Share Credentials with Organizer</h4>
                                </div>
                                <div style="display: flex; gap: 10px;">
                                    <button id="btn-share-whatsapp" class="btn btn-sm" style="flex: 1.5; background: #25D366; color: white; border: none; font-size: 0.85rem; padding: 12px; border-radius: 8px; font-weight: 600;">
                                        <i class="fa-brands fa-whatsapp"></i> WhatsApp
                                    </button>
                                    <button onclick="navigator.clipboard.writeText(window.lastWelcomeMsg).then(()=>alert('Welcome message copied!'))" class="btn btn-sm btn-secondary" style="flex: 1; font-size: 0.8rem; padding: 12px; border-radius: 8px; border-color: rgba(255,255,255,0.1);">
                                        <i class="fa-regular fa-copy"></i> Copy
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- ORGANIZER REQUESTS (NEW) -->
                    <div class="glass-card animate-on-scroll stagger-4" style="grid-column: span 2;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
                            <h3 class="feature-title" style="margin: 0;">📋 Pending Organizer Requests</h3>
                            <span class="badge" id="requests-count-badge">...</span>
                        </div>
                        <div id="admin-request-list" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;">
                            <div class="loading-spinner">Loading requests...</div>
                        </div>
                    </div>

                    <!-- VERIFIED ORGANIZERS (NEW) -->
                    <div class="glass-card animate-on-scroll stagger-5" style="grid-column: span 1; margin-top: 20px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
                            <h3 class="feature-title" style="margin: 0;">✅ Verified Organizers</h3>
                            <span class="badge" id="verified-count-badge" style="background: rgba(74, 222, 128, 0.1); color: #4ade80;">...</span>
                        </div>
                        <div id="admin-verified-list" style="max-height: 400px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px;">
                            <div class="loading-spinner">Loading verified organizers...</div>
                        </div>
                    </div>

                    <!-- DONOR SIGN-IN ACTIVITY (NEW) -->
                    <div class="glass-card animate-on-scroll stagger-6" style="grid-column: span 1; margin-top: 20px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
                            <h3 class="feature-title" style="margin: 0;">👥 Donor Activity</h3>
                            <span class="badge" id="profiles-count-badge" style="background: rgba(0, 128, 255, 0.1); color: var(--secondary-blue);">...</span>
                        </div>
                        <div id="admin-profile-list" style="max-height: 400px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px;">
                            <div class="loading-spinner">Loading activity...</div>
                        </div>
                    </div>

                    <!-- SUBMITTED CAMPAIGN REPORTS -->
                    <div class="glass-card animate-on-scroll stagger-7" style="grid-column: span 2; margin-top: 20px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
                            <h3 class="feature-title" style="margin: 0;">📊 Submitted Campaign Reports</h3>
                            <span class="badge" id="submitted-count-badge" style="background: rgba(99, 102, 241, 0.1); color: #818cf8;">...</span>
                        </div>
                        <div id="admin-submitted-list" style="display: flex; flex-direction: column; gap: 16px;">
                            <div class="loading-spinner">Loading submitted reports...</div>
                        </div>
                    </div>

                    <!-- CAMPAIGN FEEDBACKS -->
                    <div class="glass-card animate-on-scroll stagger-8" style="grid-column: span 2; margin-top: 20px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
                            <h3 class="feature-title" style="margin: 0;">📝 Organizer Feedback</h3>
                            <span class="badge" id="feedback-count-badge" style="background: rgba(255, 183, 0, 0.1); color: #ffb700;">...</span>
                        </div>
                        <div id="admin-feedback-list" style="display: flex; flex-direction: column; gap: 16px; max-height: 500px; overflow-y: auto;">
                            <div class="loading-spinner">Loading feedbacks...</div>
                        </div>
                    </div>

                </div>
            </section>
        </div>
        
        <!-- COMPREHENSIVE EDIT CAMPAIGN MODAL -->
        <div id="edit-campaign-modal" class="modal-overlay" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(15px); z-index: 2000; align-items: center; justify-content: center; padding: 20px;">
            <div class="glass-card animate-scale-in" style="max-width: 800px; width: 100%; max-height: 90vh; overflow-y: auto; position: relative; padding: 40px;">
                <button class="modal-close" id="close-edit-modal" style="position: absolute; top: 15px; right: 20px; font-size: 1.5rem; color: var(--text-muted);">&times;</button>
                <div class="section-tag" style="margin-bottom: 8px;">Edit Mode</div>
                <h3 class="feature-title" style="margin-bottom: 24px;">Campaign Configuration</h3>
                
                <form id="edit-campaign-form" style="display: flex; flex-direction: column; gap: 32px;">
                    <input type="hidden" id="edit-campaign-id">
                    
                    <!-- 1. Campaign Details -->
                    <div class="form-section">
                        <h4 style="color: var(--blood-light); border-bottom: 1px solid var(--border-subtle); padding-bottom: 8px; margin-bottom: 16px;">1. Campaign Details</h4>
                        <div class="form-group" style="margin-bottom: 16px;">
                            <label>Campaign Title</label>
                            <input type="text" id="edit-campaign-title" required placeholder="Campaign Name">
                        </div>
                        <div class="form-group" style="margin-bottom: 16px;">
                            <label>Organizer</label>
                            <input type="text" id="edit-campaign-organizer" required placeholder="Organizer Name">
                        </div>
                        <div class="form-group">
                            <label>Description</label>
                            <textarea id="edit-campaign-description" rows="3" placeholder="Campaign Description"></textarea>
                        </div>
                    </div>

                    <!-- 2. Location & Schedule -->
                    <div class="form-section">
                        <h4 style="color: var(--blood-light); border-bottom: 1px solid var(--border-subtle); padding-bottom: 8px; margin-bottom: 16px;">2. Location & Schedule</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 16px;">
                            <div class="form-group">
                                <label>State</label>
                                <select id="edit-campaign-state" required>
                                    <option value="">Select State</option>
                                    ${getStates().map(s => `<option value="${s}">${s}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>City</label>
                                <select id="edit-campaign-city" required></select>
                            </div>
                        </div>
                        <div class="form-group" style="margin-bottom: 16px;">
                            <label>Venue</label>
                            <input type="text" id="edit-campaign-venue" placeholder="e.g., Blood Bank HQ, 2nd Floor">
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                            <div class="form-group">
                                <label>Date</label>
                                <input type="date" id="edit-campaign-date" required>
                            </div>
                            <div class="form-group">
                                <label>Time (24h Format)</label>
                                <input type="time" id="edit-campaign-time" required>
                            </div>
                        </div>
                    </div>

                    <!-- 3. Campaign Goals -->
                    <div class="form-section">
                        <h4 style="color: var(--blood-light); border-bottom: 1px solid var(--border-subtle); padding-bottom: 8px; margin-bottom: 16px;">3. Campaign Goals</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 16px;">
                            <div class="form-group">
                                <label>Donor Goal</label>
                                <input type="number" id="edit-campaign-goal" required min="1">
                            </div>
                            <div class="form-group">
                                <label>Status</label>
                                <select id="edit-campaign-status">
                                    <option value="upcoming">Upcoming</option>
                                    <option value="active">Active</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div style="display: flex; gap: 12px; margin-top: 20px;">
                        <button type="submit" class="btn btn-primary" style="flex: 1;">🚀 Save All Changes</button>
                        <button type="button" class="btn btn-secondary" onclick="document.getElementById('edit-campaign-modal').style.display='none'">Cancel</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- DONOR DETAILS MODAL -->
        <div id="donor-details-modal" class="modal-overlay" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(15px); z-index: 2000; align-items: center; justify-content: center; padding: 20px;">
            <div class="glass-card animate-scale-in" style="max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto; position: relative; padding: 40px;">
                <button class="modal-close" onclick="document.getElementById('donor-details-modal').style.display='none'" style="position: absolute; top: 15px; right: 20px; font-size: 1.5rem; color: var(--text-muted);">&times;</button>
                <div class="section-tag" style="margin-bottom: 8px;">Contributor Profile</div>
                <h3 class="feature-title" id="df-name" style="margin-bottom: 24px;">Donor Name</h3>
                
                <div class="donor-details-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; text-align: left;">
                    <div class="detail-group">
                        <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Blood Group</label>
                        <div id="df-blood" style="font-weight: 700; color: var(--blood-light); font-size: 1.2rem;">--</div>
                    </div>
                    <div class="detail-group">
                        <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Status</label>
                        <div style="font-weight: 600; color: #4ade80;">Verified ✓</div>
                    </div>
                    
                    <div class="detail-group">
                        <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Email</label>
                        <div id="df-email" style="word-break: break-all;">--</div>
                    </div>
                    <div class="detail-group">
                        <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Phone</label>
                        <div id="df-phone">--</div>
                    </div>

                    <div class="detail-group">
                        <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Age / Gender</label>
                        <div id="df-age-gender">--</div>
                    </div>
                    <div class="detail-group">
                        <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Weight</label>
                        <div id="df-weight">--</div>
                    </div>
                    
                    <div class="detail-group">
                        <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Last Donation</label>
                        <div id="df-last-donation" style="font-weight: 500;">--</div>
                    </div>
                    <div class="detail-group">
                        <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Hemoglobin</label>
                        <div id="df-hemoglobin" style="font-weight: 700; color: var(--blood-light);">--</div>
                    </div>
                </div>

                <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--border-subtle); text-align: left;">
                    <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Medical Conditions</label>
                    <div id="df-medical" style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: var(--radius-sm); font-size: 0.9rem; line-height: 1.5;">--</div>
                </div>

                <div style="margin-top: 24px; text-align: left;">
                    <label style="display:block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Emergency Contact</label>
                    <div id="df-emergency" style="font-weight: 500;">--</div>
                </div>

                <div style="margin-top: 32px;">
                    <button class="btn btn-secondary" style="width: 100%;" onclick="document.getElementById('donor-details-modal').style.display='none'">Close Profile</button>
                </div>
            </div>
        </div>
    `;

    document.getElementById('admin-logout-btn').addEventListener('click', handleAdminLogout);
    document.getElementById('admin-notify-btn')?.addEventListener('click', requestNotificationPermission);
    document.getElementById('close-edit-modal').addEventListener('click', () => {
        document.getElementById('edit-campaign-modal').style.display = 'none';
    });

    const editState = document.getElementById('edit-campaign-state');
    const editCity = document.getElementById('edit-campaign-city');
    editState.addEventListener('change', () => {
        const state = editState.value;
        const cities = getCities(state);
        editCity.innerHTML = cities.map(c => `<option value="${c}">${c}</option>`).join('');
    });

    document.getElementById('edit-campaign-form').addEventListener('submit', handleUpdateCampaign);

    // Credential Generator Listeners
    document.getElementById('btn-generate-fields')?.addEventListener('click', generateCredentials);
    document.getElementById('btn-copy-creds')?.addEventListener('click', copyCredentials);
    document.getElementById('btn-create-org')?.addEventListener('click', createOrganizerAccount);

    loadAdminData();
    Animations.initScrollAnimations();

    // Auto-refresh data every 3 seconds to keep Password Resets and Activity live
    if (window.adminRefreshInterval) clearInterval(window.adminRefreshInterval);
    window.adminRefreshInterval = setInterval(() => {
        if (isAdminAuthenticated) loadAdminData(true); // pass true for silent background refresh
    }, 3000);
}

// --- DELEGATED EVENT LISTENER FOR DYNAMIC LISTS (GLOBAL) ---
document.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');
    const email = btn.getAttribute('data-email');
    const profileId = btn.getAttribute('data-profile-id');

    if (action === 'clear-activity') {
        window.clearDonorActivity(id, email);
    } else if (action === 'delete-feedback') {
        (async () => {
            if (!confirm('Are you sure you want to delete this feedback report?')) return;
            try {
                const btnRef = btn;
                btnRef.disabled = true;
                btnRef.innerHTML = '🗑️ Deleting...';
                await Store.deleteCampaignFeedback(id);
                loadAdminData();
            } catch (err) {
                alert('Error: ' + err.message);
            }
        })();
    } else if (action === 'clear-all-resets') {
        (async () => {
            if (!confirm('Are you sure you want to clear ALL password reset requests?')) return;
            try {
                const success = await Store.clearAllPasswordResetRequests();
                if (success) {
                    loadAdminData();
                } else {
                    alert('Failed to clear requests.');
                }
            } catch (err) {
                alert('Error: ' + err.message);
            }
        })();
    }
});

function generateCredentials() {
    const randomStr = Math.random().toString(36).substring(2, 8);
    const email = `org_${randomStr}@bloodline.com`;
    const password = Math.random().toString(36).substring(2, 10) + '!' + Math.floor(Math.random() * 100);

    document.getElementById('gen-email').value = email;
    document.getElementById('gen-password').value = password;

    const status = document.getElementById('gen-status');
    status.style.display = 'block';
    status.textContent = '✨ New credentials generated. Click "Create Account" to register.';
    status.style.color = 'var(--text-secondary)';
}

async function copyCredentials() {
    const email = document.getElementById('gen-email').value;
    const pass = document.getElementById('gen-password').value;
    if (!email || !pass) return;

    const text = `Email: ${email}\nPassword: ${pass}`;
    await navigator.clipboard.writeText(text);

    const status = document.getElementById('gen-status');
    status.textContent = '📋 Copied to clipboard!';
    status.style.color = '#4ade80';
    setTimeout(() => {
        status.textContent = '✨ New credentials generated. Click "Create Account" to register.';
        status.style.color = 'var(--text-secondary)';
    }, 2000);
}

async function createOrganizerAccount() {
    const email = document.getElementById('gen-email').value;
    const password = document.getElementById('gen-password').value;
    const status = document.getElementById('gen-status');
    const btn = document.getElementById('btn-create-org');

    if (!email || !password) {
        status.textContent = '❌ Please generate credentials first.';
        status.style.color = '#ff6b6b';
        status.style.display = 'block';
        return;
    }

    try {
        btn.disabled = true;
        btn.textContent = 'Processing...';
        status.textContent = '⌛ Registering account in Supabase (Admin Mode)...';
        status.style.color = 'var(--text-secondary)';

        // Use Admin API to avoid session conflicts
        await Store.adminCreateUser(email, password, { role: 'organizer' });

        if (window.pendingApprovalId) {
            await Store.approveOrganizerRequest(window.pendingApprovalId);
            window.pendingApprovalId = null;
        }

        status.textContent = '✅ Success! Organizer account created and verified.';
        status.style.color = '#4ade80';
        btn.textContent = '🚀 Create Another';
        btn.disabled = false;

        // Prep the welcome message for sharing
        const welcomeMsg = `Welcome to BloodLine! 🩸\n\nYour organizer account is ready.\n📧 Email: ${email}\n🔑 Password: ${password}\n\nLogin here: ${window.location.origin}/#/auth?role=organizer&mode=login`;
        window.lastWelcomeMsg = welcomeMsg;
        window.lastTargetEmail = email;

        // Show sharing section
        const shareSection = document.getElementById('share-creds-section');
        if (shareSection) {
            shareSection.style.display = 'block';
            document.getElementById('btn-share-whatsapp').onclick = () => {
                const phone = window.lastTargetPhone ? window.lastTargetPhone.replace(/\D/g, '') : '';
                window.open(`https://wa.me/${phone}?text=${encodeURIComponent(welcomeMsg)}`, '_blank');
            };
        }

        loadAdminData();
    } catch (error) {
        console.error('Account creation error:', error);
        status.textContent = `❌ Error: ${error.message}`;
        status.style.color = '#ff6b6b';
        btn.textContent = 'Retry Creation';
        btn.disabled = false;
    }
}

window.revokeOrganizer = async (id, email) => {
    if (confirm(`Are you sure you want to completely remove ${email}'s verified status, delete their record, and remove them from the system?`)) {
        const success = await Store.deleteOrganizerRequest(id);
        if (success) {
            // Also delete the user from Supabase Authentication
            const authDeleted = await Store.deleteAuthUser(email);
            if (authDeleted) {
                alert(`${email} has been completely removed from the system.`);
            } else {
                alert('Organizer record deleted, but failed to remove from authentication. Please delete manually from Supabase dashboard.');
            }
            loadAdminData();
        } else {
            alert("Failed to revoke access.");
        }
    }
}

window.approveRequest = async (id, email, phone) => {
    const confirmApprove = confirm(`Approve application for ${email}? This will prep credentials below for you to create.`);
    if (confirmApprove) {
        window.pendingApprovalId = id;
        window.lastTargetPhone = phone; // Store phone for WhatsApp sharing
        const password = Math.random().toString(36).substring(2, 10) + '!' + Math.floor(Math.random() * 100);
        document.getElementById('gen-email').value = email;
        document.getElementById('gen-password').value = password;

        const status = document.getElementById('gen-status');
        status.style.display = 'block';
        status.textContent = '✨ Credentials prepped. Click "Create Account" to register this user.';
        status.style.color = 'var(--text-secondary)';

        document.querySelector('.stagger-3').scrollIntoView({ behavior: 'smooth' });
    }
}

window.rejectRequest = async (id) => {
    if (confirm("Are you sure you want to reject this request and remove the user from the system?")) {
        // First, get the email from the request before deleting
        const requests = await Store.getOrganizerRequests();
        const request = requests.find(r => r.id === id || String(r.id) === String(id));
        const email = request ? request.email : null;

        const success = await Store.deleteOrganizerRequest(id);
        if (success) {
            // Also delete the user from Supabase Authentication
            if (email) {
                const authDeleted = await Store.deleteAuthUser(email);
                if (authDeleted) {
                    alert(`${email} has been rejected and removed from the system.`);
                } else {
                    alert('Request deleted, but failed to remove user from authentication.');
                }
            }
            loadAdminData();
        } else {
            alert("Failed to delete request.");
        }
    }
}

function handleAdminLogout() {
    isAdminAuthenticated = false;
    renderAdminPage();
}

// --- (Duplicate removed) ---



// --- Data Loading and Sync Logic ---




async function loadAdminData(silent = false) {
    let fetchErrors = [];

    // Fetch data independently and capture any background errors
    const campaigns = await Store.getCampaigns().catch(e => { fetchErrors.push('Campaigns: ' + e.message); return []; });
    const donors = await Store.getDonors().catch(e => { fetchErrors.push('Donors: ' + e.message); return []; });
    const profiles = await Store.getProfiles().catch(e => { fetchErrors.push('Profiles: ' + e.message); return []; });
    const requests = await Store.getOrganizerRequests().catch(e => { fetchErrors.push('Requests: ' + e.message); return []; });
    const verified = await Store.getVerifiedOrganizers().catch(e => { fetchErrors.push('Verified Orgs: ' + e.message); return []; });
    const feedbacks = await Store.getAllCampaignFeedbacks().catch(e => { fetchErrors.push('Feedbacks: ' + e.message); return []; });

    // For debugging:
    const syncStatus = document.getElementById('sync-status');
    if (syncStatus) {
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        if (fetchErrors.length > 0) {
            syncStatus.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color: #ff3b30;"></i> Sync Issue at ${now}`;
            syncStatus.title = "Some data couldn't be loaded:\n" + fetchErrors.join('\n');
            syncStatus.style.color = '#ff3b30';
        } else {
            syncStatus.innerHTML = `<i class="fa-solid fa-rotate"></i> Synced at ${now}`;
            syncStatus.style.color = '#4ade80';
            syncStatus.title = "All data is up to date!";
        }
    }

    const campaignList = document.getElementById('admin-campaign-list');
    const donorList = document.getElementById('admin-donor-list');
    const profileList = document.getElementById('admin-profile-list');
    const requestList = document.getElementById('admin-request-list');
    const resetList = document.getElementById('admin-reset-list');

    const cBadge = document.getElementById('campaign-count-badge');
    const dBadge = document.getElementById('donors-count-badge');
    const pBadge = document.getElementById('profiles-count-badge');
    const rBadge = document.getElementById('requests-count-badge');
    const vBadge = document.getElementById('verified-count-badge');
    const resetBadge = document.getElementById('resets-count-badge');

    if (cBadge) cBadge.textContent = campaigns.length;
    if (dBadge) dBadge.textContent = donors.length;
    if (pBadge) pBadge.textContent = (profiles || []).filter(p => p.role === 'donor').length;
    // Render Campaigns
    if (campaignList) {
        campaignList.innerHTML = campaigns.map(c => {
            // Find match in verified organizers if creator_email is missing
            let displayCreator = c.creator_email || null;
            if (!displayCreator && c.organizer) {
                const match = verified.find(v => v.organization === c.organizer || v.full_name === c.organizer);
                if (match) displayCreator = match.email;
            }

            return `
            <div class="admin-item glass-card" style="padding: 16px; border-radius: var(--radius-md); background: rgba(255,255,255,0.03); transition: all 0.3s ease;">
                <div style="margin-bottom: 10px;">
                    <div style="font-weight: 600; font-size: 0.95rem;">${c.name || c.title}</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary);">${c.hospital_name || c.venue} • ${c.city}</div>
                    <div style="font-size: 0.8rem; color: var(--text-primary); margin-top: 4px;">🏢 Organizer: ${c.organizer || 'Unknown'} ${displayCreator ? `<span style="color: var(--text-secondary); font-size: 0.75rem;">(${displayCreator})</span>` : ''}</div>
                    <div style="font-size: 0.75rem; color: var(--blood-light); margin-top: 4px;">🎯 Goal: ${c.goal} | 🩸 Status: ${c.status}</div>
                </div>
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button onclick="openEditCampaignModal('${c.id}')" title="Edit" style="background: rgba(255,255,255,0.06); padding: 6px 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); cursor: pointer; color: white; font-size: 0.8rem; display: flex; align-items: center; gap: 5px;">✏️ Edit</button>
                    <button onclick="handleDeleteCampaign('${c.id}')" title="Delete" style="background: rgba(230, 57, 70, 0.12); padding: 6px 14px; border-radius: 8px; border: 1px solid rgba(230, 57, 70, 0.25); cursor: pointer; color: #ff6b6b; font-size: 0.8rem; display: flex; align-items: center; gap: 5px;">🗑️ Delete</button>
                </div>
            </div>
            `;
        }).join('') || '<p style="color: var(--text-muted); text-align: center;">No campaigns found.</p>';
    }

    // Render Donors
    if (donorList) {
        donorList.innerHTML = donors.map(d => `
            <div class="admin-item glass-card" style="padding: 16px; border-radius: var(--radius-md); background: rgba(255,255,255,0.03);">
                <div style="margin-bottom: 10px;">
                    <div style="font-weight: 600; font-size: 0.95rem;">${d.name}</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary);">${d.blood_group} • ${d.email}</div>
                </div>
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button onclick="openDonorDetailsModal('${d.id}')" title="View" style="background: rgba(255,255,255,0.06); padding: 6px 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); cursor: pointer; color: white; font-size: 0.8rem; display: flex; align-items: center; gap: 5px;">👁️ View</button>
                    <button onclick="handleDeleteDonor('${d.id}')" title="Delete" style="background: rgba(230, 57, 70, 0.12); padding: 6px 14px; border-radius: 8px; border: 1px solid rgba(230, 57, 70, 0.25); cursor: pointer; color: #ff6b6b; font-size: 0.8rem; display: flex; align-items: center; gap: 5px;">🗑️ Delete</button>
                </div>
            </div>
            `).join('') || '<p style="color: var(--text-muted); text-align: center;">No donors found.</p>';
    }

    // Render Profiles (Recent donor Sign-ins)
    if (profileList) {
        const donorProfiles = (profiles || []).filter(p => p.role === 'donor');
        profileList.innerHTML = donorProfiles.map(p => {
            const lastSeen = p.last_sign_in ? new Date(p.last_sign_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Unknown';
            return `
            <div class="admin-item glass-card" style="padding: 12px 16px; border-radius: var(--radius-md); background: rgba(255,255,255,0.03); display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div style="font-weight: 500; font-size: 0.85rem;">${p.email}</div>
                    <div style="font-size: 0.7rem; color: var(--text-secondary);">Last seen: ${lastSeen}</div>
                </div>
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="height: 8px; width: 8px; border-radius: 50%; background: #4ade80; box-shadow: 0 0 10px #4ade80;"></div>
                    <button data-action="clear-activity" data-id="${p.id}" data-email="${p.email}" style="background: none; border: none; color: #ff6b6b; cursor: pointer; padding: 4px; font-size: 0.9rem;" title="Clear Activity"><i class="fa-regular fa-trash-can"></i></button>
                </div>
            </div>
            `;
        }).join('') || '<p style="color: var(--text-muted); text-align: center; font-size: 0.8rem;">No donor login activity.</p>';
    }

    // Render Requests
    // Detect new requests and notify
    if (requests && requests.length > 0) {
        if (lastRequestCount !== null && requests.length > lastRequestCount) {
            playNotificationSound();
            if (Notification.permission === "granted") {
                new Notification("New Organizer Request! 🚀", {
                    body: `${requests[0].full_name} from ${requests[0].organization} just applied.`,
                    icon: 'https://bloodline-web.vercel.app/favicon.ico'
                });
            }
        }
        lastRequestCount = requests.length;
    } else {
        lastRequestCount = 0;
    }

    if (rBadge) rBadge.textContent = requests ? requests.length : 0;
    if (requestList) {
        requestList.innerHTML = (requests || []).map(r => `
        <div class="glass-card animate-scale-in" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); padding: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                    <div>
                        <h4 style="margin: 0; color: var(--blood-light);">${r.organization}</h4>
                        <div style="font-size: 0.85rem; color: var(--text-secondary);">${r.full_name}</div>
                    </div>
                    <span class="badge" style="background: rgba(0, 128, 255, 0.1); color: var(--secondary-blue); font-size: 0.7rem;">${r.status}</span>
                </div>
                <div style="font-size: 0.8rem; line-height: 1.5; color: var(--text-muted); margin-bottom: 20px; max-height: 60px; overflow-y: auto;">
                    ${r.purpose}
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px; font-size: 0.75rem; margin-bottom: 15px;">
                    <span>📧 ${r.email}</span>
                    <span>📞 ${r.phone}</span>
                </div>
                <div style="display: flex; gap: 10px;">
                    <button onclick="approveRequest('${r.id}', '${r.email}', '${r.phone}')" class="btn btn-primary btn-sm" style="flex: 1; font-size: 0.75rem;">Approve</button>
                    <button onclick="rejectRequest('${r.id}')" class="btn btn-secondary btn-sm" style="flex: 1; font-size: 0.75rem;">Reject</button>
                </div>
            </div>
        `).join('') || '<div style="grid-column: span 2; text-align: center; color: var(--text-muted); padding: 20px;">No pending requests.</div>';
    }

    // Render Verified Organizers
    const verifiedList = document.getElementById('admin-verified-list');
    if (vBadge) vBadge.textContent = verified ? verified.length : 0;
    if (verifiedList) {
        verifiedList.innerHTML = (verified || []).map(v => `
        <div class="glass-card animate-scale-in" style="background: rgba(74, 222, 128, 0.05); border: 1px solid rgba(74, 222, 128, 0.1); padding: 20px; margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                    <div>
                        <h4 style="margin: 0; color: #4ade80;">${v.organization}</h4>
                        <div style="font-size: 0.85rem; color: var(--text-primary);">${v.full_name}</div>
                    </div>
                    <span class="badge" style="background: rgba(74, 222, 128, 0.15); color: #4ade80; font-size: 0.7rem;">Verified</span>
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px; font-size: 0.75rem; margin-bottom: 15px;">
                    <span>📧 ${v.email}</span>
                    <span>📞 ${v.phone}</span>
                </div>
                <div style="display: flex; gap: 10px;">
                    <button onclick="revokeOrganizer('${v.id}', '${v.email}')" class="btn btn-secondary btn-sm" style="flex: 1; font-size: 0.75rem; border-color: rgba(230, 57, 70, 0.3); color: #ff6b6b;">Revoke Access</button>
                </div>
            </div>
        `).join('') || '<div style="grid-column: span 2; text-align: center; color: var(--text-muted); padding: 20px;">No verified organizers found.</div>';
    }

    // Render Submitted Campaign Reports
    const submittedList = document.getElementById('admin-submitted-list');
    const sBadge = document.getElementById('submitted-count-badge');
    const submittedCampaigns = campaigns.filter(c => c.campaign_day_status === 'submitted' || c.status === 'completed');
    if (sBadge) sBadge.textContent = submittedCampaigns.length;

    if (submittedList) {
        if (submittedCampaigns.length === 0) {
            submittedList.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">No submitted reports yet.</p>';
        } else {
            const reportCards = await Promise.all(submittedCampaigns.map(async (c) => {
                const campDonors = await Store.getDonorsByCampaign(c.id);
                const presentDonors = campDonors.filter(d => d.is_present !== false);
                const totalUnits = campDonors.reduce((sum, d) => sum + (d.units_collected || 0), 0);

                // Find organizer details
                let orgPhone = '';
                let orgName = c.organizer || 'Unknown';
                const creatorEmail = c.creator_email || '';
                if (creatorEmail) {
                    const orgReq = verified.find(v => v.email === creatorEmail);
                    if (orgReq) {
                        orgPhone = orgReq.phone || '';
                        orgName = orgReq.organization || orgReq.full_name || orgName;
                    }
                }
                if (!orgPhone && c.organizer) {
                    const orgReq = verified.find(v => v.organization === c.organizer || v.full_name === c.organizer);
                    if (orgReq) {
                        orgPhone = orgReq.phone || '';
                    }
                }

                return `
                <div class="glass-card" style="background: rgba(99, 102, 241, 0.03); border: 1px solid rgba(99, 102, 241, 0.15); padding: 24px; border-radius: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px;">
                        <div>
                            <h4 style="margin: 0; font-family: var(--font-display); font-weight: 700; color: white; font-size: 1.1rem;">${c.name}</h4>
                            <div style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 4px;">
                                🏢 ${orgName} ${creatorEmail ? `<span style="color:var(--text-muted);font-size:0.75rem;">(${creatorEmail})</span>` : ''}
                            </div>
                            <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 2px;">
                                📍 ${c.city || ''}, ${c.state || ''} • 📅 ${c.date || 'N/A'}
                            </div>
                        </div>
                        <span style="background: rgba(99, 102, 241, 0.15); color: #818cf8; padding: 4px 12px; border-radius: 20px; font-size: 0.7rem; font-weight: 600;">SUBMITTED</span>
                    </div>

                    <!-- Stats Row -->
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 20px;">
                        <div style="background: rgba(74, 222, 128, 0.05); border: 1px solid rgba(74, 222, 128, 0.1); border-radius: 12px; padding: 16px; text-align: center;">
                            <div style="font-size: 1.8rem; font-weight: 800; color: #4ade80; font-family: var(--font-display);">${presentDonors.length}</div>
                            <div style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px;">Donors Present</div>
                        </div>
                        <div style="background: rgba(230, 57, 70, 0.05); border: 1px solid rgba(230, 57, 70, 0.1); border-radius: 12px; padding: 16px; text-align: center;">
                            <div style="font-size: 1.8rem; font-weight: 800; color: var(--blood-light); font-family: var(--font-display);">${totalUnits}</div>
                            <div style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px;">Units Collected</div>
                        </div>
                        <div style="background: rgba(0, 128, 255, 0.05); border: 1px solid rgba(0, 128, 255, 0.1); border-radius: 12px; padding: 16px; text-align: center;">
                            <div style="font-size: 1.8rem; font-weight: 800; color: #60a5fa; font-family: var(--font-display);">${campDonors.length}</div>
                            <div style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px;">Total Enrolled</div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div style="display: flex; gap: 12px; flex-wrap: wrap;">
                        <button onclick="downloadCampaignExcel('${c.id}')" class="btn btn-sm" style="flex: 1; background: rgba(74, 222, 128, 0.1); color: #4ade80; border: 1px solid rgba(74, 222, 128, 0.2); border-radius: 10px; font-weight: 600; padding: 12px;">
                            📥 Download Excel
                        </button>
                        <button onclick="shareCampaignWhatsApp('${c.id}', '${orgPhone.replace(/'/g, "\\'")}', '${orgName.replace(/'/g, "\\'")}', '${c.name.replace(/'/g, "\\'")}', ${presentDonors.length}, ${totalUnits})" class="btn btn-sm" style="flex: 1; background: #25D366; color: white; border: none; border-radius: 10px; font-weight: 600; padding: 12px; display: flex; align-items: center; justify-content: center; gap: 8px;">
                            <i class="fa-brands fa-whatsapp"></i> Share
                        </button>
                        <button onclick="handleDeleteCampaign('${c.id}')" class="btn btn-sm" style="background: rgba(230, 57, 70, 0.1); color: #ff6b6b; border: 1px solid rgba(230, 57, 70, 0.2); border-radius: 10px; font-weight: 600; padding: 12px; display: flex; align-items: center; justify-content: center; gap: 8px;" title="Delete Permanently">
                            <i class="fa-regular fa-trash-can"></i> Delete
                        </button>
                    </div>
                </div>
                `;
            }));
            submittedList.innerHTML = reportCards.join('');
        }
    }

    // Render Feedbacks
    const feedbackList = document.getElementById('admin-feedback-list');
    const fbBadge = document.getElementById('feedback-count-badge');
    if (fbBadge) fbBadge.textContent = feedbacks ? feedbacks.length : 0;

    if (feedbackList) {
        if (!feedbacks || feedbacks.length === 0) {
            feedbackList.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">No feedback forms recorded yet.</p>';
        } else {
            feedbackList.innerHTML = feedbacks.map(f => {
                const c = campaigns.find(camp => camp.id === f.campaign_id) || { name: 'Unknown Campaign' };
                const stars = '⭐'.repeat(f.rating || 0) + '☆'.repeat(5 - (f.rating || 0));

                return `
                <div class="glass-card" style="background: rgba(255, 183, 0, 0.03); border: 1px solid rgba(255, 183, 0, 0.15); padding: 20px; border-radius: 12px; position: relative;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                        <div>
                            <h4 style="margin: 0; font-family: var(--font-display); font-weight: 700; color: white;">${c.name}</h4>
                            <div style="color: var(--text-secondary); font-size: 0.8rem; margin-top: 4px;">
                                By: ${f.organizer_email || 'Unknown'}
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-size: 1.2rem; margin-bottom: 4px;">${stars}</div>
                            <span style="background: rgba(255, 183, 0, 0.15); color: #ffb700; padding: 4px 10px; border-radius: 20px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase;">
                                ${f.success_level ? f.success_level.replace('-', ' ') : 'N/A'}
                            </span>
                        </div>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                        <div style="background: rgba(255, 255, 255, 0.03); padding: 10px; border-radius: 8px;">
                            <div style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Donors Attended</div>
                            <div style="font-size: 1.1rem; font-weight: 700; color: white;">${f.donors_attended || 0}</div>
                        </div>
                        <div style="background: rgba(255, 255, 255, 0.03); padding: 10px; border-radius: 8px;">
                            <div style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">Units Collected</div>
                            <div style="font-size: 1.1rem; font-weight: 700; color: white;">${f.units_collected || 0}</div>
                        </div>
                    </div>

                    ${f.challenges ? `
                    <div style="margin-bottom: 12px;">
                        <span style="font-size: 0.75rem; color: #ff6b6b; font-weight: 600;">⚠️ Challenges Faced</span>
                        <div style="font-size: 0.85rem; color: var(--text-secondary); background: rgba(230, 57, 70, 0.05); padding: 8px; border-radius: 6px; margin-top: 4px;">${f.challenges}</div>
                    </div>
                    ` : ''}

                    ${f.suggestions ? `
                    <div style="margin-bottom: 16px;">
                        <span style="font-size: 0.75rem; color: #60a5fa; font-weight: 600;">💡 Suggestions for Admin</span>
                        <div style="font-size: 0.85rem; color: var(--text-secondary); background: rgba(0, 128, 255, 0.05); padding: 8px; border-radius: 6px; margin-top: 4px;">${f.suggestions}</div>
                    </div>
                    ` : ''}

                    <div style="display: flex; gap: 10px;">
                        <button data-action="delete-feedback" data-id="${f.campaign_id}" class="btn btn-secondary btn-sm" style="flex: 1; border-color: rgba(230, 57, 70, 0.3); color: #ff6b6b;">
                            🗑️ Delete Feedback
                        </button>
                    </div>
                </div>
                `;
            }).join('');
        }
    }

}

window.openEditCampaignModal = async (id) => {
    const campaign = await Store.getCampaign(id);
    if (!campaign) return;

    document.getElementById('edit-campaign-id').value = campaign.id;
    document.getElementById('edit-campaign-title').value = campaign.name || campaign.title || '';
    document.getElementById('edit-campaign-organizer').value = campaign.organizer || '';
    document.getElementById('edit-campaign-description').value = campaign.description || '';

    document.getElementById('edit-campaign-state').value = campaign.state || '';
    // Trigger city update
    const cities = getCities(campaign.state);
    const citySelect = document.getElementById('edit-campaign-city');
    citySelect.innerHTML = '<option value="">Select City</option>' + cities.map(c => `<option value="${c}">${c}</option>`).join('');
    citySelect.value = campaign.city || '';

    document.getElementById('edit-campaign-venue').value = campaign.venue || campaign.hospital_name || '';
    document.getElementById('edit-campaign-date').value = (campaign.date || '').split('T')[0];
    document.getElementById('edit-campaign-time').value = campaign.time || '';

    document.getElementById('edit-campaign-goal').value = campaign.goal || '';
    document.getElementById('edit-campaign-status').value = campaign.status || 'upcoming';

    document.getElementById('edit-campaign-modal').style.display = 'flex';
}

async function handleUpdateCampaign(e) {
    e.preventDefault();
    const id = document.getElementById('edit-campaign-id').value;
    const updates = {
        name: document.getElementById('edit-campaign-title').value,
        organizer: document.getElementById('edit-campaign-organizer').value,
        description: document.getElementById('edit-campaign-description').value,
        state: document.getElementById('edit-campaign-state').value,
        city: document.getElementById('edit-campaign-city').value,
        venue: document.getElementById('edit-campaign-venue').value,
        date: document.getElementById('edit-campaign-date').value,
        time: document.getElementById('edit-campaign-time').value,
        goal: parseInt(document.getElementById('edit-campaign-goal').value, 10),
        status: document.getElementById('edit-campaign-status').value
    };

    const result = await Store.updateCampaign(id, updates);
    if (result) {
        document.getElementById('edit-campaign-modal').style.display = 'none';
        renderAdminDashboard();
    } else {
        alert('Failed to update campaign.');
    }
}

window.handleDeleteCampaign = async (id) => {
    if (confirm('Are you absolutely sure? This will delete the campaign and ALL its donor data.')) {
        const success = await Store.deleteCampaign(id);
        if (success) {
            renderAdminDashboard();
        } else {
            alert('Failed to delete campaign.');
        }
    }
}

window.handleDeleteDonor = async (id) => {
    if (confirm('Are you sure you want to remove this donor?')) {
        const success = await Store.deleteDonor(id);
        if (success) {
            renderAdminDashboard();
        } else {
            alert('Failed to delete donor.');
        }
    }
}

window.openDonorDetailsModal = async (id) => {
    const donors = await Store.getDonors();
    const donor = donors.find(d => d.id === id);
    if (!donor) return;

    document.getElementById('df-name').textContent = donor.full_name || donor.name;
    document.getElementById('df-blood').textContent = donor.blood_group;
    document.getElementById('df-email').textContent = donor.email;
    document.getElementById('df-phone').textContent = donor.phone || 'Not provided';
    document.getElementById('df-age-gender').textContent = `${donor.age || '--'} / ${donor.gender || '--'}`;
    document.getElementById('df-weight').textContent = donor.weight ? `${donor.weight} kg` : '--';
    document.getElementById('df-last-donation').textContent = donor.last_donation ? new Date(donor.last_donation).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'First-time donor';
    document.getElementById('df-hemoglobin').textContent = donor.hemoglobin ? `${donor.hemoglobin} g/dL` : '--';
    document.getElementById('df-medical').textContent = donor.medical_conditions || 'None reported';
    document.getElementById('df-emergency').textContent = donor.emergency_contact || 'None';

    document.getElementById('donor-details-modal').style.display = 'flex';
}

/* ================================================
   EXCEL DOWNLOAD — Campaign Report
   ================================================ */
window.downloadCampaignExcel = async function (campaignId) {
    try {
        const campaign = await Store.getCampaign(campaignId);
        const donors = await Store.getDonorsByCampaign(campaignId);

        if (!campaign || donors.length === 0) {
            alert('No data available for this campaign.');
            return;
        }

        // --- PREPARE DATA ---
        const presentDonors = donors.filter(d => d.is_present !== false);
        const totalUnits = donors.reduce((sum, d) => sum + (d.units_collected || 0), 0);

        // --- CREATE WORKBOOK & WORKSHEET ---
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'BloodLine';
        const worksheet = workbook.addWorksheet('Campaign Report');

        // --- COLUMN WIDTHS (Set Early) ---
        worksheet.columns = [
            { width: 10 }, // Col A (#)
            { width: 30 }, // Col B (Name)
            { width: 10 }, // Col C (Age)
            { width: 12 }, // Col D (Gender)
            { width: 15 }, // Col E (Blood Group)
            { width: 12 }, // Col F (Weight)
            { width: 12 }, // Col G (Hb)
            { width: 20 }, // Col H (Phone)
            { width: 15 }, // Col I (Participation)
            { width: 15 }, // Col J (Units)
            { width: 40 }  // Col K (Medical)
        ];

        // --- STYLES ---
        const headerFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE63946' } }; // Blood Red
        const summaryFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8F9FA' } };
        const whiteText = { color: { argb: 'FFFFFFFF' }, bold: true };
        const boldText = { bold: true };
        const borderStyle = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };

        // --- TITLE ---
        worksheet.mergeCells('A1:K1');
        const titleCell = worksheet.getCell('A1');
        titleCell.value = '🩸 BLOODLINE OFFICIAL CAMPAIGN REPORT';
        titleCell.font = { name: 'Arial Black', size: 20, color: { argb: 'FFE63946' }, bold: true };
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
        worksheet.getRow(1).height = 40;

        worksheet.mergeCells('A2:K2');
        const subtitleCell = worksheet.getCell('A2');
        subtitleCell.value = `Generated on ${new Date().toLocaleString('en-IN')}`;
        subtitleCell.font = { italic: true, color: { argb: 'FF666666' } };
        subtitleCell.alignment = { horizontal: 'center' };

        // --- SUMMARY SECTION ---
        worksheet.addRow([]); // Gap
        const sumHeaderRow = worksheet.addRow([]);
        worksheet.mergeCells(`A${sumHeaderRow.number}:K${sumHeaderRow.number}`);
        const sumHeaderCell = worksheet.getCell(`A${sumHeaderRow.number}`);
        sumHeaderCell.value = 'CAMPAIGN SUMMARY';
        sumHeaderCell.font = { bold: true, size: 12 };

        const summaryFields = [
            ['Campaign Name', campaign.name],
            ['Organizer', campaign.organizer || 'N/A'],
            ['Venue', campaign.venue || campaign.hospital_name || 'N/A'],
            ['Location', `${campaign.city || ''}, ${campaign.state || ''}`],
            ['Date', new Date(campaign.date).toLocaleDateString('en-IN')],
            ['Total Enrolled', `${donors.length} Donors`],
            ['Total Present', `${presentDonors.length} Donors`],
            ['Total Units Collected', `${totalUnits} Units Collected 🩸`]
        ];

        summaryFields.forEach(pair => {
            const row = worksheet.addRow([]);
            const rowNum = row.number;

            // Merge A, B, C for Label
            worksheet.mergeCells(`A${rowNum}:C${rowNum}`);
            const labelCell = worksheet.getCell(`A${rowNum}`);
            labelCell.value = pair[0];
            labelCell.font = boldText;
            labelCell.fill = summaryFill;

            // Merge D through K for Value
            worksheet.mergeCells(`D${rowNum}:K${rowNum}`);
            const valueCell = worksheet.getCell(`D${rowNum}`);
            valueCell.value = pair[1];
        });

        worksheet.addRow([]); // Gap
        const tableHeaderLabelRow = worksheet.addRow([]);
        worksheet.mergeCells(`A${tableHeaderLabelRow.number}:K${tableHeaderLabelRow.number}`);
        worksheet.getCell(`A${tableHeaderLabelRow.number}`).value = '📋 DETAILED DONOR LIST';
        worksheet.getCell(`A${tableHeaderLabelRow.number}`).font = { bold: true, size: 12 };

        // --- TABLE HEADER ---
        const tableHeader = ['#', 'Donor Name', 'Age', 'Gender', 'Blood Group', 'Weight (kg)', 'Hb (g/dL)', 'Contact Phone', 'Participation', 'Units Collected', 'Medical Conditions'];
        const headerRow = worksheet.addRow(tableHeader);
        headerRow.eachCell((cell) => {
            cell.fill = headerFill;
            cell.font = whiteText;
            cell.alignment = { horizontal: 'center' };
            cell.border = borderStyle;
        });

        // --- DATA ROWS ---
        donors.forEach((d, i) => {
            const rowData = [
                i + 1,
                d.full_name || d.name || 'Unknown',
                d.age || '--',
                d.gender || '--',
                d.blood_group || '--',
                d.weight || '--',
                d.hemoglobin || '--',
                d.phone || '--',
                d.is_present !== false ? 'PRESENT' : 'ABSENT',
                d.units_collected || 0,
                d.medical_conditions || 'None'
            ];
            const row = worksheet.addRow(rowData);

            // Zebra striping
            if (i % 2 === 1) {
                row.eachCell((cell) => {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } };
                });
            }

            // Alignment and styles
            row.getCell(1).alignment = { horizontal: 'center' };
            row.getCell(3).alignment = { horizontal: 'center' };
            row.getCell(4).alignment = { horizontal: 'center' };
            row.getCell(5).alignment = { horizontal: 'center', vertical: 'middle' };
            row.getCell(5).font = { bold: true, color: { argb: 'FFCC0000' } };
            row.getCell(6).alignment = { horizontal: 'center' };
            row.getCell(7).alignment = { horizontal: 'center' };
            row.getCell(7).font = { bold: true, color: { argb: 'FFEF4444' } };
            row.getCell(9).alignment = { horizontal: 'center' };
            row.getCell(10).alignment = { horizontal: 'center' };
            row.getCell(10).font = boldText;

            // Conditional formatting for participation
            if (d.is_present !== false) {
                row.getCell(9).font = { color: { argb: 'FF166534' }, bold: true };
            } else {
                row.getCell(9).font = { color: { argb: 'FF991B1B' }, bold: true };
            }

            row.eachCell((cell) => {
                cell.border = borderStyle;
            });
        });

        // --- FOOTER ---
        worksheet.addRow([]);
        const finalFooterRow = worksheet.addRow([]);
        worksheet.mergeCells(`A${finalFooterRow.number}:K${finalFooterRow.number}`);
        const footerCell = worksheet.getCell(`A${finalFooterRow.number}`);
        footerCell.value = `© ${new Date().getFullYear()} BloodLine™ Admin Portal. Internal System Generated Report.`;
        footerCell.font = { italic: true, size: 9, color: { argb: 'FF999999' } };

        // --- EXPORT & DOWNLOAD ---
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);

        const safeName = (campaign.name || 'campaign').replace(/[^a-zA-Z0-9]/g, '_');
        const link = document.createElement('a');
        link.href = url;
        link.download = `BloodLine_${safeName}_Report.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

    } catch (err) {
        console.error('Excel download error:', err);
        alert('Failed to generate report: ' + err.message);
    }
};

/* ================================================
   WHATSAPP SHARE — Campaign Report
   ================================================ */
window.shareCampaignWhatsApp = function (campaignId, orgPhone, orgName, campaignName, donorsPresent, totalUnits) {
    const phone = (orgPhone || '').replace(/\D/g, '');

    const message = `Dear ${orgName},

Thank you for organizing *${campaignName}* with BloodLine! 🩸

📊 *Campaign Summary:*
• Total Donors Present: *${donorsPresent}*
• Total Units Collected: *${totalUnits}*

Your dedication to saving lives is truly commendable. Every unit collected makes a real difference.

We look forward to partnering with you again for future campaigns!

With gratitude,
*Team BloodLine* ❤️
https://bloodline-web.vercel.app/`;

    const waUrl = phone
        ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
        : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(waUrl, '_blank');
};
