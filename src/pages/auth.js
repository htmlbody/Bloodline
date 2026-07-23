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
                    <div class="form-group">
                        <label>Password</label>
                        <div class="input-wrapper">
                            <span class="input-icon"><i class="fa-solid fa-lock"></i></span>
                            <input type="password" id="auth-password" placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" required>
                        </div>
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
    const successSplash = document.getElementById('success-splash');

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
    const authError = document.getElementById('auth-error');
    const globalError = document.getElementById('auth-error-global');

    let currentRole = 'donor';
    let currentMode = 'login'; // 'login' or 'signup'

    // Particles Setup
    initParticles();

    // -- Role Selection --
    roleCards.forEach(card => {
        card.addEventListener('click', () => {
            currentRole = card.dataset.role;
            roleBadge.textContent = currentRole;
            roleBadge.style.color = currentRole === 'donor' ? 'var(--primary)' : 'var(--secondary-blue)';
            roleBadge.style.background = currentRole === 'donor' ? 'rgba(255, 26, 26, 0.15)' : 'rgba(0, 128, 255, 0.15)';

            roleSelection.classList.remove('active');
            setTimeout(() => {
                authSection.classList.add('active');
            }, 300);
        });
    });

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

            if (currentMode === 'login') {
                authTitle.textContent = 'Welcome Back';
                authSubtitle.textContent = 'Please enter your credentials to login.';
                submitText.textContent = 'Sign In';
            } else {
                authTitle.textContent = 'Join BloodLine';
                authSubtitle.textContent = 'Create your ' + currentRole + ' account.';
                submitText.textContent = 'Create Account';
            }
            authError.style.display = 'none';
        });
    });

    // -- Form Submit (Supabase Integration) --
    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = (authEmail.value || '').trim().toLowerCase();
        const password = authPassword.value;
        const submitBtn = document.getElementById('auth-submit');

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
                await Store.signUp(email, password, { role: currentRole });

                // Instantly switch back to Login UI
                const loginTab = document.querySelector('.tab-btn[data-mode="login"]');
                if (loginTab) loginTab.click();

                // Show beautiful success message on the Login tab
                authError.innerText = 'Account created successfully! Please sign in.';
                authError.style.color = '#00ff7f';
                authError.style.display = 'block';
            }
        } catch (error) {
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

// Dedicated Particle System for Success Splash
function initSplashParticles() {
    // No-op - removed separate background particles per user request to avoid "black screen"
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
