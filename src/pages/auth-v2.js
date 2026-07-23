/* ================================================
   AUTH PAGE — Premium Login & Sign Up
   ================================================ */
async function renderAuthPage() {
    // Check if user is already logged in
    const session = await Store.getSession();
    if (session) {
        window.location.hash = '#/';
        return;
    }

    // Ensure we are in auth mode
    document.body.classList.add('auth-is-active');
    const app = document.getElementById('app');

    // Ported Premium HTML
    app.innerHTML = `
        <div id="preview-bg">
            <canvas id="particle-canvas"></canvas>
            <div class="glow-orb orb-1"></div>
            <div class="glow-orb orb-2"></div>
            <div class="glow-orb orb-3"></div>
        </div>

        <!-- ROLE SELECTION (Initial State) -->
        <div id="role-selection" class="section active">
            <div class="brand-header">
                <span class="logo-icon">🩸</span>
                <h1>BloodLine</h1>
                <p>Select your path to continue</p>
            </div>

            <div class="role-grid">
                <div class="role-card" data-role="donor">
                    <div class="role-icon-wrapper">
                        <span class="role-emoji" style="display: flex; align-items: center; justify-content: center;">🩸</span>
                        <div class="role-glow"></div>
                    </div>
                    <h2>I am a Donor</h2>
                    <p>I want to save lives by donating blood and finding campaigns.</p>
                    <button class="btn btn-secondary">Continue &rarr;</button>
                    <div class="card-border"></div>
                </div>

                <div class="role-card" data-role="organizer">
                    <div class="role-icon-wrapper">
                        <span class="role-emoji">🏥</span>
                        <div class="role-glow blue"></div>
                    </div>
                    <h2>I am an Organizer</h2>
                    <p>I want to manage campaigns, track analytics and help donor networks.</p>
                    <button class="btn btn-secondary">Continue &rarr;</button>
                    <div class="card-border"></div>
                </div>
            </div>
            
            <div class="footer-links" style="margin-top: 2rem;">
                 <div id="auth-error-global" class="auth-error" style="display:none; color: #ff3b30; text-align: center;"></div>
            </div>
        </div>

        <!-- NEED HELP CENTER — Fixed Bottom -->
        <div id="auth-help-widget" style="position: fixed; bottom: 24px; right: 24px; z-index: 9999;">
            <button id="auth-help-toggle" style="width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(135deg, #ff1a1a, #cc0000); border: none; cursor: pointer; color: white; font-size: 1.4rem; box-shadow: 0 8px 32px rgba(255, 26, 26, 0.4); transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); display: flex; align-items: center; justify-content: center;">
                💬
            </button>
            <div id="auth-help-panel" style="display: none; position: absolute; bottom: 70px; right: 0; width: 360px; max-height: 480px; overflow-y: auto; background: rgba(12, 12, 20, 0.95); backdrop-filter: blur(30px); -webkit-backdrop-filter: blur(30px); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.6); padding: 0;">
                <!-- Header -->
                <div style="padding: 18px 20px; border-bottom: 1px solid rgba(255,255,255,0.06); display: flex; align-items: center; gap: 12px;">
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #ff1a1a, #cc0000); display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink: 0;">🤖</div>
                    <div>
                        <div style="font-weight: 700; font-size: 0.95rem; color: #fff;">BloodLine Assistant</div>
                        <div style="font-size: 0.7rem; color: #4ade80; display: flex; align-items: center; gap: 4px;"><span style="width: 6px; height: 6px; background: #4ade80; border-radius: 50%; display: inline-block;"></span> Online</div>
                    </div>
                </div>
                <!-- Body -->
                <div id="auth-help-body" style="padding: 20px;">
                    <p style="font-size: 0.85rem; color: rgba(255,255,255,0.6); margin-bottom: 18px; line-height: 1.6;">Hi there! 👋 How can I help you today?</p>

                    <!-- FOR DONORS -->
                    <div style="margin-bottom: 16px;">
                        <div style="font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: rgba(255,26,26,0.7); margin-bottom: 10px;">🩸 For Donors</div>
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <button class="auth-quick-btn" data-action="donor-login" style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 14px; color: rgba(255,255,255,0.7); cursor: pointer; font-size: 0.8rem; transition: all 0.2s ease; text-align: left; display: flex; align-items: center; gap: 10px;">
                                <span style="font-size: 1rem;">🔐</span> How do I Login as a Donor?
                            </button>
                            <button class="auth-quick-btn" data-action="donor-register" style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 14px; color: rgba(255,255,255,0.7); cursor: pointer; font-size: 0.8rem; transition: all 0.2s ease; text-align: left; display: flex; align-items: center; gap: 10px;">
                                <span style="font-size: 1rem;">📝</span> How do I Register as a Donor?
                            </button>
                        </div>
                    </div>

                    <!-- FOR ORGANIZERS -->
                    <div style="margin-bottom: 16px;">
                        <div style="font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: rgba(0,128,255,0.7); margin-bottom: 10px;">🏥 For Organizers</div>
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <button class="auth-quick-btn" data-action="org-apply" style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 14px; color: rgba(255,255,255,0.7); cursor: pointer; font-size: 0.8rem; transition: all 0.2s ease; text-align: left; display: flex; align-items: center; gap: 10px;">
                                <span style="font-size: 1rem;">📋</span> Apply to Become an Organizer
                            </button>
                            <button class="auth-quick-btn" data-action="org-login" style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 14px; color: rgba(255,255,255,0.7); cursor: pointer; font-size: 0.8rem; transition: all 0.2s ease; text-align: left; display: flex; align-items: center; gap: 10px;">
                                <span style="font-size: 1rem;">🔐</span> How do I Login as an Organizer?
                            </button>
                        </div>
                    </div>

                    <!-- GENERAL -->
                    <div>
                        <div style="font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: rgba(255,255,255,0.3); margin-bottom: 10px;">⚙️ Account</div>
                        <div style="display: flex; flex-direction: column; gap: 6px;">
                            <button class="auth-quick-btn" data-action="find-hospitals-redirect" style="background: rgba(255,107,107,0.1); border: 1px solid rgba(255,26,26,0.2); border-radius: 12px; padding: 10px 14px; color: #ff6b6b; cursor: pointer; font-size: 0.8rem; transition: all 0.2s ease; text-align: left; display: flex; align-items: center; gap: 10px;">
                                <span style="font-size: 1rem;">🏥</span> Find Nearby Hospitals
                            </button>
                            <button class="auth-quick-btn" data-action="forgot-password" style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 14px; color: rgba(255,255,255,0.7); cursor: pointer; font-size: 0.8rem; transition: all 0.2s ease; text-align: left; display: flex; align-items: center; gap: 10px;">
                                <span style="font-size: 1rem;">🔑</span> Forgot Password / Reset
                            </button>
                            <button class="auth-quick-btn" data-action="what-is-bloodline" style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px 14px; color: rgba(255,255,255,0.7); cursor: pointer; font-size: 0.8rem; transition: all 0.2s ease; text-align: left; display: flex; align-items: center; gap: 10px;">
                                <span style="font-size: 1rem;">💡</span> What is BloodLine?
                            </button>
                        </div>
                    </div>
                </div>
                <!-- Hospitals Container -->
                <div id="auth-help-hospitals" style="display: none; padding: 20px;"></div>
            </div>
        </div>

        <!-- AUTH FORM (Hidden Initially) -->
        <div id="auth-section" class="section">
            <div class="auth-card">
                <button id="back-to-roles" class="btn-icon">&larr;</button>
                <div class="auth-header">
                    <span id="role-badge" class="badge">Donor</span>
                    <h2 id="auth-title">Welcome Back</h2>
                    <p id="auth-subtitle">Please enter your credentials to login.</p>
                </div>

                <div class="auth-tabs">
                    <button class="tab-btn active" data-mode="login">Login</button>
                    <button class="tab-btn" data-mode="signup">Register</button>
                </div>

                <form id="auth-form">
                    <div id="auth-error" class="auth-error" style="display:none; color: #ff3b30; margin-bottom: 1rem; text-align: center; font-size: 0.9rem;"></div>
                    
                    <div class="form-group">
                        <label>Email Address</label>
                        <div class="input-wrapper">
                            <span class="input-icon"><i class="fa-regular fa-envelope"></i></span>
                            <input type="email" id="auth-email" placeholder="name@company.com" required>
                        </div>
                    </div>
                    <div class="form-group" id="auth-phone-group" style="display:none;">
                        <label>WhatsApp Number</label>
                        <div class="input-wrapper">
                            <span class="input-icon"><i class="fa-brands fa-whatsapp"></i></span>
                            <input type="tel" id="auth-phone" placeholder="e.g. 9876543210 (10 digits)">
                        </div>
                    </div>
                    <div class="form-group">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <label style="margin: 0;">Password</label>
                            <a href="#/request-reset" id="forgot-password-link" style="font-size: 0.75rem; color: var(--blood-light); text-decoration: none; font-weight: 500; opacity: 0.8; transition: opacity 0.2s;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.8'">Forgot Password?</a>
                        </div>
                        <div class="input-wrapper">
                            <span class="input-icon"><i class="fa-solid fa-lock"></i></span>
                            <input type="password" id="auth-password" placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" required>
                        </div>
                        <!-- Password Strength Meter (Register only) -->
                        <div id="password-strength-section" style="display:none; margin-top:10px;">
                            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                                <div style="flex:1;height:4px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden;">
                                    <div id="strength-bar" style="height:100%;width:0%;border-radius:4px;transition:all 0.4s ease;"></div>
                                </div>
                                <span id="strength-label" style="font-size:0.7rem;font-weight:600;min-width:50px;text-align:right;color:var(--text-muted);"></span>
                            </div>
                            <div id="password-requirements" style="font-size:0.72rem;color:var(--text-muted);line-height:1.7;">
                                <div id="req-length"><span style="margin-right:4px;">✗</span> At least 8 characters</div>
                                <div id="req-upper"><span style="margin-right:4px;">✗</span> One uppercase letter</div>
                                <div id="req-number"><span style="margin-right:4px;">✗</span> One number</div>
                                <div id="req-special"><span style="margin-right:4px;">✗</span> One special character (!@#$%)</div>
                            </div>
                        </div>
                    </div>

                    <!-- 🛡️ Security CAPTCHA (Register only) -->
                    <div class="form-group" id="captcha-group" style="display:none;">
                        <label style="display:flex;align-items:center;gap:8px;">
                            <i class="fa-solid fa-shield-halved" style="color:var(--blood-light);"></i>
                            Security Check <span style="font-size:0.7rem;color:var(--text-muted);">(Prove you're human)</span>
                        </label>
                        <div style="display:flex;align-items:center;gap:12px;">
                            <div id="captcha-question" style="background:rgba(230,57,70,0.08);border:1px solid rgba(230,57,70,0.2);border-radius:10px;padding:10px 16px;font-family:var(--font-display);font-size:1.1rem;font-weight:700;color:var(--blood-light);letter-spacing:1px;white-space:nowrap;user-select:none;"></div>
                            <span style="color:var(--text-muted);font-weight:600;">=</span>
                            <div class="input-wrapper" style="flex:1;">
                                <span class="input-icon"><i class="fa-solid fa-calculator"></i></span>
                                <input type="number" id="captcha-answer" placeholder="Your answer" autocomplete="off">
                            </div>
                        </div>
                    </div>

                    <!-- 🍯 Honeypot (hidden anti-bot trap) -->
                    <div style="position:absolute;left:-9999px;top:-9999px;opacity:0;height:0;width:0;overflow:hidden;" aria-hidden="true" tabindex="-1">
                        <label>Leave this empty</label>
                        <input type="text" id="auth-website" name="website" autocomplete="off" tabindex="-1">
                    </div>

                    <button type="submit" class="btn btn-submit" id="auth-submit">
                        <span id="auth-submit-text" class="submit-text">Sign In</span>
                        <div class="btn-glare"></div>
                    </button>
                </form>
            </div>
        </div>
    `;

    // Initialize Logic
    initPremiumAuthLogic();
}

function initPremiumAuthLogic() {
    const roleSelection = document.getElementById('role-selection');
    const authSection = document.getElementById('auth-section');
    const roleCards = document.querySelectorAll('.role-card');
    const roleBadge = document.getElementById('role-badge');
    const backBtn = document.getElementById('back-to-roles');

    const tabBtns = document.querySelectorAll('.tab-btn');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const submitText = document.getElementById('auth-submit-text');

    const authForm = document.getElementById('auth-form');
    const authEmail = document.getElementById('auth-email');
    const authPassword = document.getElementById('auth-password');
    const authPhoneGroup = document.getElementById('auth-phone-group');
    const authPhone = document.getElementById('auth-phone');
    const authError = document.getElementById('auth-error');
    const globalError = document.getElementById('auth-error-global');

    let currentRole = 'donor';
    let currentMode = 'login'; // 'login' or 'signup'

    // --- Security: CAPTCHA state ---
    let captchaAnswer = 0;
    function generateCaptcha() {
        const ops = ['+', '×'];
        const op = ops[Math.floor(Math.random() * ops.length)];
        let a, b;
        if (op === '×') {
            a = Math.floor(Math.random() * 9) + 2;
            b = Math.floor(Math.random() * 9) + 2;
            captchaAnswer = a * b;
        } else {
            a = Math.floor(Math.random() * 40) + 10;
            b = Math.floor(Math.random() * 40) + 10;
            captchaAnswer = a + b;
        }
        const questionEl = document.getElementById('captcha-question');
        if (questionEl) questionEl.textContent = `${a} ${op} ${b}`;
        const answerInput = document.getElementById('captcha-answer');
        if (answerInput) answerInput.value = '';
    }

    // --- Security: Rate limiting ---
    let lastRegistrationTime = parseInt(sessionStorage.getItem('bl_last_reg') || '0', 10);
    const REGISTRATION_COOLDOWN_MS = 30000; // 30 seconds

    // --- Security: Password strength checker ---
    const passwordInput = document.getElementById('auth-password');
    if (passwordInput) {
        passwordInput.addEventListener('input', () => {
            if (currentMode !== 'signup') return;
            const val = passwordInput.value;
            const hasLength = val.length >= 8;
            const hasUpper = /[A-Z]/.test(val);
            const hasNumber = /[0-9]/.test(val);
            const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val);
            const score = [hasLength, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;

            const colors = ['#ff3b30', '#ff9500', '#ffd60a', '#4ade80'];
            const labels = ['Weak', 'Fair', 'Good', 'Strong'];
            const bar = document.getElementById('strength-bar');
            const label = document.getElementById('strength-label');
            if (bar) {
                bar.style.width = (score * 25) + '%';
                bar.style.background = colors[score - 1] || '#ff3b30';
            }
            if (label) {
                label.textContent = val.length > 0 ? labels[score - 1] || 'Weak' : '';
                label.style.color = colors[score - 1] || '#ff3b30';
            }

            // Update requirement indicators
            const updateReq = (id, met) => {
                const el = document.getElementById(id);
                if (el) {
                    el.querySelector('span').textContent = met ? '✓' : '✗';
                    el.style.color = met ? '#4ade80' : 'var(--text-muted)';
                }
            };
            updateReq('req-length', hasLength);
            updateReq('req-upper', hasUpper);
            updateReq('req-number', hasNumber);
            updateReq('req-special', hasSpecial);
        });
    }

    // Particles Setup
    initParticles();

    // -- URL Parameter Detection --
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    const requestedRole = params.get('role');
    const requestedMode = params.get('mode');
    const requestedAction = params.get('action');

    if (requestedAction === 'find-hospitals') {
        setTimeout(() => {
            startAuthHospitalSearch();
            const cleanHash = window.location.hash.split('?')[0];
            window.history.replaceState(null, '', cleanHash);
        }, 600);
    }

    if (requestedRole) {
        const targetCard = document.querySelector(`.role-card[data-role="${requestedRole}"]`);
        if (targetCard) {
            currentRole = requestedRole;
            if (requestedMode === 'login') {
                currentMode = 'login';
                // Trigger the card click manually but skip the organizer redirect logic
                roleBadge.textContent = 'Organizer';
                roleBadge.style.color = 'var(--secondary-blue)';
                roleBadge.style.background = 'rgba(0, 128, 255, 0.15)';

                roleSelection.classList.remove('active');
                setTimeout(() => {
                    authSection.classList.add('active');
                    // Ensure login tab is active
                    const loginTab = document.querySelector('.tab-btn[data-mode="login"]');
                    if (loginTab) loginTab.click();
                }, 300);
            } else {
                setTimeout(() => targetCard.click(), 100);
            }
        }
    }

    // -- Role Selection --
    roleCards.forEach(card => {
        card.addEventListener('click', () => {
            currentRole = card.dataset.role;

            // Organizer → go straight to the application form (UNLESS specifically in login mode)
            if (currentRole === 'organizer' && currentMode === 'signup') {
                window.location.hash = '#/request-organizer';
                return;
            }

            roleBadge.textContent = currentRole === 'donor' ? 'Donor' : 'Organizer';
            roleBadge.style.color = currentRole === 'donor' ? 'var(--primary)' : 'var(--secondary-blue)';
            roleBadge.style.background = currentRole === 'donor' ? 'rgba(255, 26, 26, 0.15)' : 'rgba(0, 128, 255, 0.15)';

            roleSelection.classList.remove('active');
            setTimeout(() => {
                authSection.classList.add('active');
            }, 300);
        });
    });

    // -- Help Toggle --
    const helpToggle = document.getElementById('auth-help-toggle');
    const helpPanel = document.getElementById('auth-help-panel');
    if (helpToggle && helpPanel) {
        helpToggle.addEventListener('click', () => {
            const isVisible = helpPanel.style.display !== 'none';
            helpPanel.style.display = isVisible ? 'none' : 'block';
            helpToggle.textContent = isVisible ? '💬' : '✕';
            helpToggle.style.background = isVisible
                ? 'linear-gradient(135deg, #ff1a1a, #cc0000)'
                : 'linear-gradient(135deg, #333, #222)';
        });

        // Quick action handlers
        document.querySelectorAll('.auth-quick-btn').forEach(btn => {
            const action = btn.dataset.action;
            if (action) {
                btn.addEventListener('click', () => {
                    helpPanel.style.display = 'none';
                    helpToggle.textContent = '💬';
                    helpToggle.style.background = 'linear-gradient(135deg, #ff1a1a, #cc0000)';

                    switch (action) {
                        case 'donor-login':
                            document.querySelector('[data-role=donor]').click();
                            break;
                        case 'donor-register':
                            document.querySelector('[data-role=donor]').click();
                            setTimeout(() => {
                                const regTab = document.querySelector('.tab-btn[data-mode="signup"]');
                                if (regTab) regTab.click();
                            }, 400);
                            break;
                        case 'org-apply':
                            window.location.hash = '#/request-organizer';
                            break;
                        case 'org-login':
                            alert('Note for Organizers: Please select "Sign In" with your provided credentials.\n\n(We have opened the Organizer Login form for you!)');
                            // Programmatically trigger the login flow
                            window.location.hash = '#/auth?role=organizer&mode=login';
                            window.location.reload(); // Force refresh to trigger parameter detection
                            break;
                        case 'forgot-password':
                            window.location.hash = '#/request-reset';
                            break;
                        case 'find-hospitals-redirect':
                            startAuthHospitalSearch();
                            break;
                        case 'what-is-bloodline':
                            alert('BloodLine is India\'s premier platform for managing blood donation campaigns.\n\n🩸 Donors can find and join campaigns near them\n🏥 Organizers can create and manage campaigns\n📊 Real-time analytics and inventory tracking\n🤖 AI-powered chatbot assistance\n\nTogether, we save lives!');
                            break;
                    }
                });
            }

            // Hover effects
            btn.addEventListener('mouseenter', () => {
                btn.style.background = 'rgba(255,255,255,0.08)';
                btn.style.borderColor = 'rgba(255,255,255,0.15)';
                btn.style.color = '#fff';
                btn.style.transform = 'translateX(4px)';
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.background = 'rgba(255,255,255,0.04)';
                btn.style.borderColor = 'rgba(255,255,255,0.08)';
                btn.style.color = 'rgba(255,255,255,0.7)';
                btn.style.transform = 'translateX(0)';
            });
        });
    }

    // -- Back to Roles --
    backBtn.addEventListener('click', () => {
        authSection.classList.remove('active');
        setTimeout(() => {
            roleSelection.classList.add('active');
        }, 300);
    });

    // -- Tabs Logic --
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetMode = btn.dataset.mode;

            if (targetMode === 'signup' && currentRole === 'organizer') {
                window.location.hash = '#/request-organizer';
                return;
            }

            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            currentMode = targetMode;

            // Toggle security fields based on mode
            const captchaGroup = document.getElementById('captcha-group');
            const strengthSection = document.getElementById('password-strength-section');
            const forgotLink = document.getElementById('forgot-password-link');

            if (currentMode === 'login') {
                authTitle.textContent = 'Welcome Back';
                authSubtitle.textContent = 'Please enter your credentials to login.';
                submitText.textContent = 'Sign In';
                if (authPhoneGroup) {
                    authPhoneGroup.style.display = 'none';
                    authPhone.required = false;
                }
                if (captchaGroup) captchaGroup.style.display = 'none';
                if (strengthSection) strengthSection.style.display = 'none';
                if (forgotLink) forgotLink.style.display = '';
            } else {
                authTitle.textContent = 'Join BloodLine';
                authSubtitle.textContent = 'Create your ' + currentRole + ' account.';
                submitText.textContent = 'Create Account';
                if (authPhoneGroup) {
                    authPhoneGroup.style.display = 'block';
                    authPhone.required = true;
                }
                if (captchaGroup) captchaGroup.style.display = 'block';
                if (strengthSection) strengthSection.style.display = 'block';
                if (forgotLink) forgotLink.style.display = 'none';
                generateCaptcha();
            }
            authError.style.display = 'none';
        });
    });

    // -- Form Submit (Supabase Integration) --
    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = authEmail.value;
        const password = authPassword.value;
        const phone = authPhone ? authPhone.value : '';
        const submitBtn = document.getElementById('auth-submit');

        // --- Security Checks (Registration only) ---
        if (currentMode === 'signup') {
            // 🍯 Honeypot check
            const honeypot = document.getElementById('auth-website');
            if (honeypot && honeypot.value.length > 0) {
                // Bot detected — silently pretend success
                authError.innerText = 'Account created successfully! Please sign in.';
                authError.style.color = '#00ff7f';
                authError.style.display = 'block';
                const loginTab = document.querySelector('.tab-btn[data-mode="login"]');
                if (loginTab) loginTab.click();
                return;
            }

            // ⏱️ Rate limiting
            const now = Date.now();
            const timeSinceLast = now - lastRegistrationTime;
            if (timeSinceLast < REGISTRATION_COOLDOWN_MS) {
                const secondsLeft = Math.ceil((REGISTRATION_COOLDOWN_MS - timeSinceLast) / 1000);
                authError.innerText = `Too many attempts. Please wait ${secondsLeft} seconds before trying again.`;
                authError.style.color = '#ff3b30';
                authError.style.display = 'block';
                return;
            }

            // 🔐 Password strength validation
            const hasLength = password.length >= 8;
            const hasUpper = /[A-Z]/.test(password);
            const hasNumber = /[0-9]/.test(password);
            const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
            if (!hasLength || !hasUpper || !hasNumber || !hasSpecial) {
                authError.innerText = 'Password must be at least 8 characters with an uppercase letter, number, and special character.';
                authError.style.color = '#ff3b30';
                authError.style.display = 'block';
                return;
            }

            // 🧮 CAPTCHA validation
            const captchaInput = document.getElementById('captcha-answer');
            if (!captchaInput || parseInt(captchaInput.value, 10) !== captchaAnswer) {
                authError.innerText = 'Incorrect security answer. Please solve the math problem.';
                authError.style.color = '#ff3b30';
                authError.style.display = 'block';
                generateCaptcha();
                return;
            }

            // 📱 Phone validation
            if (phone && !/^\d{10}$/.test(phone.replace(/\D/g, '').slice(-10))) {
                authError.innerText = 'Please enter a valid 10-digit phone number.';
                authError.style.color = '#ff3b30';
                authError.style.display = 'block';
                return;
            }
        }

        try {
            submitBtn.style.pointerEvents = 'none';
            submitText.textContent = 'Processing...';
            authError.style.display = 'none';

            if (currentMode === 'login') {
                await Store.signIn(email, password);
                // Direct redirect without splash
                window.location.hash = '#/';
                window.location.reload();
            } else {
                await Store.signUp(email, password, { role: currentRole, phone: phone });

                // Record registration timestamp for rate limiting
                lastRegistrationTime = Date.now();
                sessionStorage.setItem('bl_last_reg', String(lastRegistrationTime));

                // Instantly switch back to Login UI
                const loginTab = document.querySelector('.tab-btn[data-mode="login"]');
                if (loginTab) loginTab.click();

                // Show beautiful success message on the Login tab
                authError.innerText = 'Account created successfully! Please sign in.';
                authError.style.color = '#00ff7f';
                authError.style.display = 'block';
            }
        } catch (error) {
            window.isAuthFlowLock = false; // Release lock if it fails
            console.error('Auth error:', error);
            let errorMsg = error.message || 'Authentication failed.';

            // If they accidentally tried to register an existing account, switch them to login
            if (currentMode === 'signup' && errorMsg.toLowerCase().includes('already registered')) {
                const loginTab = document.querySelector('.tab-btn[data-mode="login"]');
                if (loginTab) loginTab.click();

                authError.innerText = 'Account already exists. Please sign in instead.';
                authError.style.color = '#ff3b30';
                authError.style.display = 'block';
            } else {
                authError.innerText = errorMsg;
                authError.style.color = '#ff3b30';
                authError.style.display = 'block';
            }

            submitText.textContent = currentMode === 'login' ? 'Sign In' : 'Create Account';
        } finally {
            submitBtn.style.pointerEvents = 'auto';
        }
    });
}

// Minimal Particle System for Background
function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height;
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const particles = [];
    for (let i = 0; i < 50; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 2 + 1,
            dx: (Math.random() - 0.5) * 0.5,
            dy: Math.random() * -1 - 0.5,
            c: Math.random() > 0.5 ? '#ff1a1a' : '#4d0000'
        });
    }

    function animate() {
        requestAnimationFrame(animate);
        ctx.clearRect(0, 0, width, height);

        particles.forEach(p => {
            p.x += p.dx;
            p.y += p.dy;

            if (p.x < 0 || p.x > width) p.dx *= -1;
            if (p.y < 0) p.y = height;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.c;
            ctx.fill();
        });
    }
    animate();
}

// --- Auth Page Specific Hospital Finder ---
function startAuthHospitalSearch() {
    const helpPanel = document.getElementById('auth-help-panel');
    const helpBody = document.getElementById('auth-help-body');
    const helpHospitals = document.getElementById('auth-help-hospitals');
    const helpToggle = document.getElementById('auth-help-toggle');

    // Ensure panel is open
    if (helpPanel) helpPanel.style.display = 'block';
    if (helpToggle) {
        helpToggle.textContent = '✕';
        helpToggle.style.background = 'linear-gradient(135deg, #ff1a1a, #cc0000)';
    }

    if (!helpBody || !helpHospitals) return;

    helpBody.style.display = 'none';
    helpHospitals.style.display = 'block';

    // Show Location Choice UI
    helpHospitals.innerHTML = `
        <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 15px;">
            <div style="font-weight: 700; color: white; display:flex; align-items:center; gap:8px;"><span style="font-size:1.2rem;">📍</span> Location Needed</div>
            <button id="auth-help-back-main" style="background:none; border:none; color: rgba(255,255,255,0.5); cursor:pointer; font-size: 0.8rem; transition:color 0.2s;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.5)'">&larr; Back</button>
        </div>
        <p style="font-size: 0.85rem; color: rgba(255,255,255,0.7); margin-bottom: 20px; line-height: 1.5;">To find the nearest blood banks and hospitals, we need your location.</p>
        
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px;">
            <button id="auth-loc-auto" style="background: rgba(255,26,26,0.15); border: 1px solid rgba(255,26,26,0.3); border-radius: 12px; padding: 14px; color: #ff4d4d; cursor: pointer; font-size: 0.9rem; font-weight: 600; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px;" onmouseover="this.style.background='rgba(255,26,26,0.25)'" onmouseout="this.style.background='rgba(255,26,26,0.15)'">
                <span>🧭</span> Automatically Detect Location
            </button>
            <div style="text-align: center; color: rgba(255,255,255,0.3); font-size: 0.8rem; margin: 4px 0;">OR</div>
            <div style="display: flex; gap: 8px;">
                <input type="text" id="auth-loc-manual-input" placeholder="Enter City or Pincode" style="flex: 1; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 12px 16px; color: white; font-size: 0.9rem; outline: none;" onfocus="this.style.borderColor='#ff1a1a'" onblur="this.style.borderColor='rgba(255,255,255,0.1)'">
                <button id="auth-loc-manual-btn" style="background: #ff1a1a; border: none; border-radius: 12px; padding: 0 20px; color: white; cursor: pointer; font-weight: 600; transition: background 0.2s;" onmouseover="this.style.background='#cc0000'" onmouseout="this.style.background='#ff1a1a'">Search</button>
            </div>
        </div>
    `;

    document.getElementById('auth-help-back-main').onclick = () => {
        helpHospitals.style.display = 'none';
        helpBody.style.display = 'block';
    };

    document.getElementById('auth-loc-auto').onclick = () => {
        // Show searching state
        helpHospitals.innerHTML = `
            <div style="text-align: center; padding: 30px 10px;">
                <div style="font-size: 2.5rem; margin-bottom: 15px; filter: drop-shadow(0 0 10px rgba(255,26,26,0.3)); display: inline-block; animation: pulse 1.5s infinite;">📍</div>
                <h3 style="color: white; margin-bottom: 10px; font-family: 'Outfit', sans-serif;">Requesting Location Access</h3>
                <p style="color: rgba(255,255,255,0.6); font-size: 0.85rem;">Please click <strong>"Allow"</strong> when your browser asks for your location.</p>
            </div>
        `;

        if (!navigator.geolocation) {
            helpHospitals.innerHTML = `<div style="padding: 20px; color: #ff3b30; text-align: center;">Geolocation is not supported by your browser.<br><br><button onclick="startAuthHospitalSearch()" class="btn btn-secondary btn-sm" style="margin-top:15px; border-radius:12px;">Try Again</button></div>`;
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude, longitude } = pos.coords;
                try {
                    const hospitals = await Store.searchNearbyHospitals(latitude, longitude);
                    displayAuthHospitals(hospitals);
                } catch (err) {
                    helpHospitals.innerHTML = `<div style="padding: 20px; color: #ff3b30; text-align: center;">Error fetching hospitals. Please try again later.<br><br><button onclick="startAuthHospitalSearch()" class="btn btn-secondary btn-sm" style="margin-top:15px; border-radius:12px;">Go Back</button></div>`;
                }
            },
            (err) => {
                let errorMsg = "Location access denied. Please enable location permissions or enter your city manually.";
                if (err.code === err.PERMISSION_DENIED) {
                    alert("⚠️ Browser Location Blocked ⚠️\n\nYour browser (Chrome/Edge/Safari) has actively blocked the location popup for this site.\n\nJavascript cannot force the popup to appear again. To fix this:\n1. Click the Lock/Info icon on the left side of your URL address bar.\n2. Change 'Location' to 'Ask' or 'Allow'.\n3. Reload the page and try again.");
                    errorMsg = "Your browser has blocked the location popup. Please click the Lock icon in your address bar to allow location, then try again.";
                }
                helpHospitals.innerHTML = `<div style="padding: 20px; color: #ff3b30; text-align: center;">${errorMsg}<br><br><button onclick="startAuthHospitalSearch()" class="btn btn-secondary btn-sm" style="margin-top:15px; border-radius:12px;">Back to Search Options</button></div>`;
            }
        );
    };

    document.getElementById('auth-loc-manual-btn').onclick = () => {
        const input = document.getElementById('auth-loc-manual-input').value.trim();
        if (input) {
            handleAuthManualLocation(input);
        }
    };

    document.getElementById('auth-loc-manual-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const input = e.target.value.trim();
            if (input) handleAuthManualLocation(input);
        }
    });
}

async function handleAuthManualLocation(query) {
    const helpHospitals = document.getElementById('auth-help-hospitals');

    helpHospitals.innerHTML = `
        <div style="text-align: center; padding: 30px 10px;">
            <div style="font-size: 2.5rem; margin-bottom: 15px; filter: drop-shadow(0 0 10px rgba(255,26,26,0.3)); display: inline-block; animation: pulse 1.5s infinite;">🔍</div>
            <h3 style="color: white; margin-bottom: 10px; font-family: 'Outfit', sans-serif;">Searching specific location</h3>
            <p style="color: rgba(255,255,255,0.6); font-size: 0.85rem;">Looking up hospitals in "${query}"...</p>
        </div>
    `;

    try {
        const geoResponse = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
        const geoData = await geoResponse.json();

        if (geoData && geoData.length > 0) {
            const lat = parseFloat(geoData[0].lat);
            const lon = parseFloat(geoData[0].lon);
            const hospitals = await Store.searchNearbyHospitals(lat, lon);
            displayAuthHospitals(hospitals);
        } else {
            helpHospitals.innerHTML = `<div style="padding: 20px; color: #ff3b30; text-align: center;">Could not find location "${query}".<br><br><button onclick="startAuthHospitalSearch()" class="btn btn-secondary btn-sm" style="margin-top:15px; border-radius:12px;">Try Another Location</button></div>`;
        }
    } catch (err) {
        helpHospitals.innerHTML = `<div style="padding: 20px; color: #ff3b30; text-align: center;">Error translating location. Please try again later.<br><br><button onclick="startAuthHospitalSearch()" class="btn btn-secondary btn-sm" style="margin-top:15px; border-radius:12px;">Go Back</button></div>`;
    }
}

function displayAuthHospitals(hospitals) {
    const helpHospitals = document.getElementById('auth-help-hospitals');
    const helpBody = document.getElementById('auth-help-body');
    if (!hospitals || hospitals.length === 0) {
        helpHospitals.innerHTML = `<div style="padding: 20px; text-align: center; color: white;">No hospitals found nearby.<br><br><button id="auth-help-back" class="btn btn-secondary btn-sm" style="margin-top:15px; border-radius:12px;">Go Back</button></div>`;
        document.getElementById('auth-help-back').onclick = () => { helpHospitals.style.display = 'none'; helpBody.style.display = 'block'; };
        return;
    }

    let html = `
        <div style="margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 10px;">
            <div style="font-weight: 700; color: white; display:flex; align-items:center; gap:8px;"><span style="font-size:1.2rem;">🏥</span> Nearby Hospitals</div>
            <button id="auth-help-back" style="background:none; border:none; color: rgba(255,255,255,0.5); cursor:pointer; font-size: 0.8rem; transition:color 0.2s;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.5)'">&larr; Back</button>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px; max-height: 350px; overflow-y: auto; padding-right: 5px;" class="auth-hospital-list">
    `;

    hospitals.forEach(h => {
        const address = h.address || "Address unavailable";

        let actionsHtml = `<div style="display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap;">`;

        if (h.lat && h.lon) {
            actionsHtml += `<button onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}', '_blank')" style="flex:1; background: rgba(255,26,26,0.15); color: #ff4d4d; border: 1px solid rgba(255,26,26,0.3); border-radius: 8px; padding: 6px 10px; font-size: 0.75rem; font-weight: 600; cursor: pointer; transition: all 0.2s; display:flex; align-items:center; justify-content:center; gap:4px;" onmouseover="this.style.background='rgba(255,26,26,0.25)'" onmouseout="this.style.background='rgba(255,26,26,0.15)'">🧭 Directions</button>`;
        }

        if (h.phone && h.phone !== "N/A") {
            // Clean phone number for tel: link (remove spaces, etc)
            const cleanPhone = h.phone.replace(/[^\d+]/g, '');
            actionsHtml += `<button onclick="window.open('tel:${cleanPhone}', '_self')" style="flex:1; background: rgba(74, 222, 128, 0.15); color: #4ade80; border: 1px solid rgba(74, 222, 128, 0.3); border-radius: 8px; padding: 6px 10px; font-size: 0.75rem; font-weight: 600; cursor: pointer; transition: all 0.2s; display:flex; align-items:center; justify-content:center; gap:4px;" onmouseover="this.style.background='rgba(74, 222, 128, 0.25)'" onmouseout="this.style.background='rgba(74, 222, 128, 0.15)'">📞 Call</button>`;
        }

        if (h.website) {
            // Ensure website has http prefix
            const url = h.website.startsWith('http') ? h.website : `https://${h.website}`;
            actionsHtml += `<button onclick="window.open('${url}', '_blank')" style="flex:1; background: rgba(59, 130, 246, 0.15); color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.3); border-radius: 8px; padding: 6px 10px; font-size: 0.75rem; font-weight: 600; cursor: pointer; transition: all 0.2s; display:flex; align-items:center; justify-content:center; gap:4px;" onmouseover="this.style.background='rgba(59, 130, 246, 0.25)'" onmouseout="this.style.background='rgba(59, 130, 246, 0.15)'">🌐 Website</button>`;
        }

        actionsHtml += `</div>`;

        html += `
            <div style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 14px; transition: all 0.2s;">
                <div style="font-weight: 700; color: white; margin-bottom: 4px; font-size: 0.95rem; font-family: 'Outfit', sans-serif;">${h.name}</div>
                <div style="font-size: 0.75rem; color: rgba(255,255,255,0.6); line-height: 1.5;">📍 ${address}</div>
                ${actionsHtml}
            </div>
        `;
    });

    html += `</div>`;
    helpHospitals.innerHTML = html;

    document.getElementById('auth-help-back').onclick = () => {
        helpHospitals.style.display = 'none';
        helpBody.style.display = 'block';
    };
}
