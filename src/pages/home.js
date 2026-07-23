/* ================================================
   HOME PAGE
   ================================================ */
async function renderHomePage() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="page-enter">
            <!-- HERO (Loading) -->
            <section class="hero loading-hero">
                <div class="hero-bg">
                    <canvas id="hero-particles"></canvas>
                    <div class="hero-glow"></div>
                </div>
                <div class="hero-content" style="display:flex;align-items:center;justify-content:center;min-height:400px">
                    <div class="loading-spinner">🩸 Loading real-time data...</div>
                </div>
            </section>
        </div>
    `;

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

    try {
        let orgName = null;
        if (isOrganizer && user?.email) {
            const orgReq = await Store.getOrganizerRequestByEmail(user.email);
            orgName = orgReq?.organization || orgReq?.org_name;
        }

        const stats = await Store.getTotalStats(isOrganizer ? user.email : null, orgName);

        app.innerHTML = `
            <div class="page-enter">
                <!-- HERO -->
                <section class="hero">
                    <div class="hero-bg">
                        <canvas id="hero-particles"></canvas>
                        <div class="hero-glow"></div>
                        <div class="hero-glow-2"></div>
                    </div>
                    <div class="hero-content">
                        <div class="hero-text">
                            <div class="hero-badge">
                                <span class="badge-dot"></span>
                                Live Campaign Tracking
                            </div>
                            <h1 class="hero-title">
                                Every Drop<br/>
                                <span class="highlight">Saves Lives</span>
                            </h1>
                            <p class="hero-subtitle">
                                Create blood donation campaigns, connect with donors across India,
                                and track your impact in real-time. Together, we save lives.
                            </p>
                            
                            ${user ? `
                            <div class="hero-actions">
                                ${isOrganizer ? `
                                <a href="#/create-campaign" class="btn btn-primary btn-lg">
                                    🩸 Create Campaign
                                </a>
                                ` : ''}
                                <a href="#/campaigns" class="btn btn-secondary btn-lg">
                                    Browse Campaigns &rarr;
                                </a>
                            </div>
                            ` : `
                            <div class="hero-actions">
                                <a href="#/auth" class="btn btn-primary btn-lg">
                                    🩸 Join as Organizer
                                </a>
                                <a href="#/campaigns" class="btn btn-secondary btn-lg">
                                    Browse Campaigns →
                                </a>
                            </div>
                            `}
                        </div>
                        <div class="hero-stats-grid">
                            <div class="hero-stat-card animate-on-scroll stagger-1">
                                <span class="stat-icon">🏥</span>
                                <div class="stat-number" data-count="${stats.totalCampaigns}" data-format="comma">0</div>
                                <div class="stat-label">Campaigns</div>
                            </div>
                            <div class="hero-stat-card animate-on-scroll stagger-2">
                                <span class="stat-icon">🫀</span>
                                <div class="stat-number" data-count="${stats.totalDonors}" data-format="comma">0</div>
                                <div class="stat-label">Donors Enrolled</div>
                            </div>
                            <div class="hero-stat-card animate-on-scroll stagger-3">
                                <span class="stat-icon">🔴</span>
                                <div class="stat-number" data-count="${stats.activeCampaigns}" data-format="comma">0</div>
                                <div class="stat-label">Active Campaigns</div>
                            </div>
                            <div class="hero-stat-card animate-on-scroll stagger-4">
                                <span class="stat-icon">💖</span>
                                <div class="stat-number" data-count="${stats.livesSaved}" data-format="comma">0</div>
                                <div class="stat-label">Lives Saved</div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- FEATURES -->
                <section class="page-section">
                    <div class="section-header animate-on-scroll">
                        <div class="section-tag">✨ Why BloodLine</div>
                        <h2 class="section-title">Intelligent Campaign Management</h2>
                        <p class="section-subtitle">Everything you need to organize, track, and grow blood donation campaigns across India.</p>
                    </div>
                    <div class="features-grid">
                        <div class="feature-card animate-on-scroll stagger-1">
                            <div class="feature-icon">📊</div>
                            <h3 class="feature-title">Real-Time Analytics</h3>
                            <p class="feature-desc">Track campaign performance with live dashboards, monthly reports, and blood group distribution insights.</p>
                        </div>
                        <div class="feature-card animate-on-scroll stagger-2">
                            <div class="feature-icon">📍</div>
                            <h3 class="feature-title">Pan-India Coverage</h3>
                            <p class="feature-desc">Create campaigns in any state or city across India. Reach donors where they are with location-smart tools.</p>
                        </div>
                        <div class="feature-card animate-on-scroll stagger-3">
                            <div class="feature-icon">⚡</div>
                            <h3 class="feature-title">Instant Enrollment</h3>
                            <p class="feature-desc">Donors can enroll in seconds with our streamlined form. Email verification ensures authentic participation.</p>
                        </div>
                        <div class="feature-card animate-on-scroll stagger-4">
                            <div class="feature-icon">💪</div>
                            <h3 class="feature-title">Campaign Strength</h3>
                            <p class="feature-desc">Visualize enrollment strength for every campaign. Know exactly how close you are to your donation goals.</p>
                        </div>
                        <div class="feature-card animate-on-scroll stagger-5">
                            <div class="feature-icon">🤖</div>
                            <h3 class="feature-title">AI Chat Assistant</h3>
                            <p class="feature-desc">Got questions? Our chatbot helps donors understand eligibility, find campaigns, and navigate the platform.</p>
                        </div>
                        <div class="feature-card animate-on-scroll stagger-6">
                            <div class="feature-icon">🛡️</div>
                            <h3 class="feature-title">Secure & Private</h3>
                            <p class="feature-desc">Donor data is protected with email verification and secure storage. Your privacy is our priority.</p>
                        </div>
                    </div>
                </section>

                <!-- CTA -->
                <section class="page-section">
                    <div class="cta-section animate-on-scroll">
                        <h2 class="cta-title">Ready to Save Lives?</h2>
                        <p class="cta-subtitle">Start a campaign today and make a difference in your community.</p>
                        <div class="hero-actions" style="justify-content:center">
                            ${!user || isOrganizer ? `<a href="#/${user ? 'create-campaign' : 'auth'}" class="btn btn-primary btn-lg">Create Your First Campaign</a>` : ''}
                            <a href="#/analytics" class="btn btn-secondary btn-lg">View Analytics</a>
                        </div>
                    </div>
                </section>
            </div>
        `;

        // Logout button listener
        const logoutBtn = document.getElementById('home-logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                await Store.signOut();
                window.location.hash = '#/';
                window.location.reload(); // Force reload to trigger router gating
            });
        }

        // Init particles & animations
        setTimeout(() => {
            Animations.initParticles(document.getElementById('hero-particles'));
            Animations.initScrollAnimations();
            Animations.initRipples();
        }, 100);
    } catch (error) {
        console.error(error);
        // Fallback or error UI
    }
}
