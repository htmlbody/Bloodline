const requestResetHTML = `
<style>
    body.auth-is-active {
        overflow-y: auto !important;
        overflow-x: hidden !important;
    }
    .auth-is-active #app { 
        padding: 0 !important; 
        height: auto !important;
        min-height: 100vh !important;
        display: flex !important; 
        flex-direction: column !important;
        align-items: center !important; 
        justify-content: center !important; 
    }
    .step-content { display: none; }
    .step-content.active { display: block; }
</style>

<div class="auth-section active" style="display: flex; align-items: center; justify-content: center; min-height: 100vh; width: 100%; padding: 40px 20px; position: relative; z-index: 10;">
    <div class="auth-box animate-slide-up" style="max-width: 500px; width: 100%; padding: 40px; text-align: center; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-xl); backdrop-filter: blur(20px); box-shadow: var(--shadow-lg);">
        
        <!-- Header -->
        <div style="margin-bottom: 30px;">
            <div class="role-icon-wrapper" style="margin: 0 auto 24px; width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; background: rgba(230, 57, 70, 0.1); border-radius: 50%;">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--blood-light)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <div class="role-glow"></div>
            </div>
            
            <h2 style="font-family: var(--font-display); font-size: 2.2rem; font-weight: 800; color: white; margin-bottom: 8px; letter-spacing: -1px;">Secure Recovery</h2>
            <p id="step-description" style="color: var(--text-secondary); font-size: 0.95rem; line-height: 1.5;">
                Enter your registered email to receive a recovery code via WhatsApp/SMS.
            </p>
        </div>

        <!-- STEP 1: Email Entry -->
        <div id="step-1" class="step-content active">
            <form id="form-email" style="text-align: left;">
                <div class="form-group">
                    <label style="display: block; color: var(--text-primary); font-size: 0.85rem; font-weight: 600; margin-bottom: 8px;">Registered Email Address</label>
                    <div class="input-wrapper" style="position: relative;">
                        <span style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: var(--text-muted);"><i class="fa-regular fa-envelope"></i></span>
                        <input type="email" id="reset-email" class="auth-input" placeholder="donor@example.com" required style="width: 100%; padding: 14px 16px 14px 48px; background: rgba(0, 0, 0, 0.3); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); color: white;">
                    </div>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 24px; height: 50px; font-weight: 700;">Send Recovery Code</button>
            </form>
        </div>

        <!-- STEP 2: OTP Entry -->
        <div id="step-2" class="step-content">
            <form id="form-otp" style="text-align: left;">
                <div class="form-group">
                    <label style="display: block; color: var(--text-primary); font-size: 0.85rem; font-weight: 600; margin-bottom: 8px;">6-Digit Verification Code</label>
                    <div class="input-wrapper" style="position: relative;">
                        <span style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: var(--text-muted);"><i class="fa-solid fa-key"></i></span>
                        <input type="text" id="reset-otp" class="auth-input" placeholder="######" maxLength="6" required style="width: 100%; padding: 14px 16px 14px 48px; background: rgba(0, 0, 0, 0.3); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); color: white; letter-spacing: 4px; font-weight: 700;">
                    </div>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 24px; height: 50px; font-weight: 700;">Verify Code</button>
                <p style="text-align: center; margin-top: 15px; font-size: 0.8rem; color: var(--text-muted);">Didn't get the code? <a href="#" id="resend-otp" style="color: var(--blood-light); text-decoration: none;">Resend</a></p>
            </form>
        </div>

        <!-- STEP 3: New Password -->
        <div id="step-3" class="step-content">
            <form id="form-password" style="text-align: left;">
                <div class="form-group">
                    <label style="display: block; color: var(--text-primary); font-size: 0.85rem; font-weight: 600; margin-bottom: 8px;">Create New Password</label>
                    <div class="input-wrapper" style="position: relative;">
                        <span style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: var(--text-muted);"><i class="fa-solid fa-lock"></i></span>
                        <input type="password" id="new-password" class="auth-input" placeholder="••••••••" required style="width: 100%; padding: 14px 16px 14px 48px; background: rgba(0, 0, 0, 0.3); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); color: white;">
                    </div>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 24px; height: 50px; font-weight: 700;">Reset Password & Login</button>
            </form>
        </div>

        <div id="reset-status" class="status-msg" style="margin-top: 20px; text-align: center; border-radius: var(--radius-md); font-size: 0.85rem;"></div>

        <!-- Back Link -->
        <div style="border-top: 1px solid var(--border-subtle); padding-top: 24px; margin-top: 30px;">
            <button id="btn-back-to-login" style="background: transparent; border: none; color: var(--text-muted); font-weight: 600; font-size: 0.9rem; cursor: pointer;">
                <i class="fa-solid fa-arrow-left" style="margin-right: 8px;"></i> Return to Sign In
            </button>
        </div>
    </div>
</div>
`;

window.renderRequestReset = function () {
    console.log('[OTP DEBUG] Rendering requestReset page (v1.5)');
    const app = document.getElementById('app');
    app.innerHTML = requestResetHTML;

    const state = {
        email: '',
        otp: '',
        step: 1
    };

    const description = document.getElementById('step-description');
    const statusDiv = document.getElementById('reset-status');

    function setStep(stepNum) {
        state.step = stepNum;
        document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
        document.getElementById(`step-${stepNum}`).classList.add('active');
        statusDiv.innerHTML = '';
        statusDiv.style.display = 'none';

        if (stepNum === 2) {
            description.innerHTML = `Code sent to phone associated with <b>${state.email}</b>.`;
        } else if (stepNum === 3) {
            description.innerHTML = `Verification successful. Please choose a strong new password.`;
        }
    }

    function showStatus(msg, isError = false) {
        statusDiv.style.display = 'block';
        statusDiv.style.padding = '12px';
        statusDiv.style.borderRadius = '8px';
        statusDiv.style.marginTop = '20px';
        statusDiv.style.background = isError ? 'rgba(230, 57, 70, 0.1)' : 'rgba(74, 222, 128, 0.1)';
        statusDiv.style.color = isError ? '#ff6b6b' : '#4ade80';
        statusDiv.innerHTML = msg;
    }

    // --- FORM HANDLERS ---

    function showSimulatedWhatsApp(phone, otp) {
        const notifyHtml = `
            <div id="wa-notify" style="position: fixed; top: 20px; right: 20px; width: 320px; background: #25D366; color: white; padding: 16px; border-radius: 16px; box-shadow: 0 10px 40px rgba(0,0,0,0.3); z-index: 10000; display: flex; align-items: flex-start; gap: 12px; cursor: pointer; animation: slideInRight 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
                <div style="width: 40px; height: 40px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 1.2rem;">🩸</div>
                <div style="flex: 1;">
                    <div style="font-weight: 800; font-size: 0.9rem; margin-bottom: 2px; display: flex; justify-content: space-between;">
                        BloodLine System <span style="font-weight: 400; opacity: 0.8; font-size: 0.7rem;">now</span>
                    </div>
                    <div style="font-size: 0.85rem; line-height: 1.4;">Your Recovery Code: <b style="letter-spacing: 1px; font-size: 1rem;">${otp}</b></div>
                </div>
                <button onclick="this.parentElement.remove()" style="background:transparent; border:none; color:white; font-size:1.2rem; cursor:pointer; padding:0 4px;">&times;</button>
            </div>
            <style>
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            </style>
        `;
        const div = document.createElement('div');
        div.innerHTML = notifyHtml;
        document.body.appendChild(div);

        // Auto-remove after 8 seconds
        setTimeout(() => {
            const el = document.getElementById('wa-notify');
            if (el) el.remove();
        }, 8000);
    }

    // Step 1: Send OTP
    document.getElementById('form-email').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = (document.getElementById('reset-email').value || '').trim().toLowerCase();
        console.log(`[OTP DEBUG] Step 1: "Send Recovery Code" clicked for: ${email}`);
        const btn = e.target.querySelector('button');

        try {
            btn.disabled = true;
            btn.innerText = 'Checking...';

            console.log('[OTP DEBUG] Calling Store.sendResetOTP...');
            const result = await Store.sendResetOTP(email);
            state.email = email;

            // Show simulated WhatsApp for demo
            if (result.success && result.otp) {
                showSimulatedWhatsApp(result.phone || 'your phone', result.otp);
            }

            // For Demo: If OTP is returned in result, log it clearly
            if (result.otp) console.log(`%c[DEMO] Recovery OTP: ${result.otp}`, 'background: #222; color: #bada55; padding: 5px;');

            setStep(2);
        } catch (err) {
            showStatus(err.message, true);
            btn.disabled = false;
            btn.innerText = 'Send Recovery Code';
        }
    });

    // Step 2: Verify OTP
    document.getElementById('form-otp').addEventListener('submit', async (e) => {
        e.preventDefault();
        const otp = document.getElementById('reset-otp').value.trim();
        const btn = e.target.querySelector('button');

        try {
            btn.disabled = true;
            btn.innerText = 'Verifying...';

            await Store.verifyResetOTP(state.email, otp);
            state.otp = otp;
            setStep(3);
        } catch (err) {
            showStatus(err.message, true);
            btn.disabled = false;
            btn.innerText = 'Verify Code';
        }
    });

    // Step 3: Complete Reset
    document.getElementById('form-password').addEventListener('submit', async (e) => {
        e.preventDefault();
        const password = document.getElementById('new-password').value;
        const btn = e.target.querySelector('button');

        if (password.length < 6) {
            showStatus('Password must be at least 6 characters.', true);
            return;
        }

        try {
            btn.disabled = true;
            btn.innerText = 'Updating...';

            await Store.completePasswordReset(state.email, password);

            showStatus('✅ Password updated successfully! Redirecting...');
            setTimeout(() => {
                window.location.hash = '#/auth';
            }, 2000);
        } catch (err) {
            showStatus(err.message, true);
            btn.disabled = false;
            btn.innerText = 'Reset Password & Login';
        }
    });

    document.getElementById('resend-otp').addEventListener('click', (e) => {
        e.preventDefault();
        setStep(1);
    });

    document.getElementById('btn-back-to-login').addEventListener('click', () => {
        window.location.hash = '#/auth';
    });
};

function renderRequestResetPage() {
    window.renderRequestReset();
}
