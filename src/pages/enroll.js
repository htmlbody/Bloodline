/* ================================================
   ENROLL PAGE — Donor enrollment form
   ================================================ */
async function renderEnrollPage(campaignId) {
    const app = document.getElementById('app');
    app.innerHTML = '<div class="loading-spinner" style="text-align:center;padding:100px">🩸 Loading campaign details...</div>';

    const campaign = await Store.getCampaign(campaignId);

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

    let emailVerified = false;
    let otpCode = '';

    // Auto-verify if already logged in with the same email
    const session = await Store.getSession();
    const userEmail = session?.user?.email;

    app.innerHTML = `
        <div class="page-enter page-section">
            <a href="#/campaign/${campaignId}" class="back-link">← Back to Campaign</a>

            <div class="section-header">
                <div class="section-tag">🩸 Enroll as Donor</div>
                <h2 class="section-title">Join: ${campaign.name || campaign.title}</h2>
                <p class="section-subtitle">📍 ${campaign.city}, ${campaign.state} · 📅 ${campaign.date ? new Date(campaign.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBD'}</p>
            </div>
            <div style="display:flex; justify-content:center; margin-top:20px; margin-bottom:30px;">
                <div class="stat-card" style="padding:15px; text-align:center; min-width: 200px;">
                    <div style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:1px;">Venue</div>
                    <div style="font-weight:700; color:var(--blood-light);">${campaign.venue || campaign.hospital_name || 'TBD'}</div>
                </div>
            </div>
            <div class="form-container" style="max-width: 800px;">
                <div class="form-card">
                    <form id="enroll-form" novalidate>
                        <!-- Section 1: Personal Info -->
                        <div class="form-section">
                            <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:24px;color:var(--blood-light);font-size:1.3rem;">
                                1. Personal Information
                            </h3>
                            <div class="form-group">
                                <label class="form-label">Full Name <span class="required">*</span></label>
                                <input type="text" id="donor-name" placeholder="Enter your full name" required />
                                <div class="form-error" id="err-donor-name">Please enter your name</div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Age <span class="required">*</span></label>
                                    <input type="number" id="donor-age" placeholder="e.g., 25" min="18" max="65" required />
                                    <div class="form-error" id="err-donor-age">Age must be 18-65</div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Gender <span class="required">*</span></label>
                                    <select id="donor-gender" required>
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <div class="form-error" id="err-donor-gender">Please select gender</div>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Blood Group <span class="required">*</span></label>
                                    <select id="donor-blood-group" required>
                                        <option value="">Select Blood Group</option>
                                        <option value="A+">A+ (A Positive)</option>
                                        <option value="A-">A- (A Negative)</option>
                                        <option value="B+">B+ (B Positive)</option>
                                        <option value="B-">B- (B Negative)</option>
                                        <option value="AB+">AB+ (AB Positive)</option>
                                        <option value="AB-">AB- (AB Negative)</option>
                                        <option value="O+">O+ (O Positive)</option>
                                        <option value="O-">O- (O Negative)</option>
                                    </select>
                                    <div class="form-error" id="err-donor-blood-group">Please select blood group</div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Weight (kg) <span class="required">*</span></label>
                                    <input type="number" id="donor-weight" placeholder="e.g., 60" min="50" required />
                                    <div class="form-error" id="err-donor-weight">Weight must be ≥ 50 kg</div>
                                </div>
                            </div>
                        </div>

                        <hr style="border:none;border-top:1px solid var(--border-subtle);margin:32px 0;">

                        <!-- Section 2: Contact & Email Verification -->
                        <div class="form-section">
                            <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:24px;color:var(--blood-light);font-size:1.3rem;">
                                2. Contact & Verification
                            </h3>
                            <div class="form-group">
                                <label class="form-label">Phone Number <span class="required">*</span></label>
                                <input type="tel" id="donor-phone" placeholder="+91 98765 43210" required />
                                <div class="form-error" id="err-donor-phone">Please enter a valid phone number</div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">
                                    Email <span class="required">*</span>
                                    <span class="verified-badge" id="email-verified-badge" style="display:none">✅ Verified</span>
                                </label>
                                <div class="email-verify-group">
                                    <input type="email" id="donor-email" placeholder="your@email.com" required />
                                    <button type="button" class="btn btn-secondary btn-sm verify-btn" id="send-otp-btn">
                                        Send OTP
                                    </button>
                                </div>
                                <div class="form-error" id="err-donor-email">Please enter a valid email</div>
                                <div class="otp-section" id="otp-section">
                                    <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:8px">
                                        Enter the verification code sent to your email:
                                    </p>
                                    <div class="otp-input-row">
                                        <input type="text" class="otp-input" maxlength="1" data-otp="1" />
                                        <input type="text" class="otp-input" maxlength="1" data-otp="2" />
                                        <input type="text" class="otp-input" maxlength="1" data-otp="3" />
                                        <input type="text" class="otp-input" maxlength="1" data-otp="4" />
                                    </div>
                                    <button type="button" class="btn btn-primary btn-sm" id="verify-otp-btn" style="margin-top:12px">
                                        Verify Code
                                    </button>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Emergency Contact Number</label>
                                <input type="tel" id="donor-emergency" placeholder="+91 98765 43210" />
                            </div>
                        </div>

                        <hr style="border:none;border-top:1px solid var(--border-subtle);margin:32px 0;">

                        <!-- Section 3: Medical History -->
                        <div class="form-section">
                            <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:24px;color:var(--blood-light);font-size:1.3rem;">
                                3. Medical Information
                            </h3>
                            <div class="form-group">
                                <label class="form-label">Last Blood Donation Date</label>
                                <input type="date" id="donor-last-donation" max="9999-12-31" />
                                <p style="font-size:0.78rem;color:var(--text-muted);margin-top:4px">
                                    Leave blank if this is your first time donating
                                </p>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Hemoglobin Level (g/dL)</label>
                                <input type="number" id="donor-hemoglobin" placeholder="e.g., 13.5" step="0.1" min="7" max="20" />
                                <p style="font-size:0.78rem;color:var(--text-muted);margin-top:4px">
                                    Minimum 12.5 g/dL required for donation
                                </p>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Medical Conditions</label>
                                <textarea id="donor-medical" rows="3" placeholder="List any existing medical conditions, allergies, or medications..."></textarea>
                            </div>
                            <div class="form-group">
                                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:0.9rem;">
                                    <input type="checkbox" id="donor-consent" style="width:auto;accent-color:var(--blood-red);" />
                                    I confirm that I am in good health and the information provided is accurate. I consent to donate blood. <span class="required">*</span>
                                </label>
                                <div class="form-error" id="err-donor-consent">You must agree to continue</div>
                            </div>
                            
                            <div class="form-actions" style="margin-top: 40px; text-align: center;">
                                <button type="submit" class="btn btn-primary btn-lg" id="enroll-submit-btn" style="width: 100%; max-width: 300px;">
                                    🩸 Complete Enrollment
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    // Populate email and auto-verify if possible
    const emailInput = document.getElementById('donor-email');
    if (userEmail && emailInput) {
        emailInput.value = userEmail;
        emailVerified = true;
        const emailVerifiedBadge = document.getElementById('email-verified-badge');
        const sendOtpBtnInitial = document.getElementById('send-otp-btn');
        if (emailVerifiedBadge) emailVerifiedBadge.style.display = 'inline-flex';
        if (sendOtpBtnInitial) sendOtpBtnInitial.style.display = 'none';
        emailInput.disabled = true;
    }

    // ... (OTP logic remains the same) ...
    // OTP Email Verification
    const sendOtpBtn = document.getElementById('send-otp-btn');
    const otpSection = document.getElementById('otp-section');
    const verifyOtpBtn = document.getElementById('verify-otp-btn');
    const emailBadge = document.getElementById('email-verified-badge');

    sendOtpBtn.addEventListener('click', () => {
        const email = document.getElementById('donor-email').value.trim();
        if (!email || !email.includes('@')) {
            showError('err-donor-email', 'donor-email');
            return;
        }
        otpCode = String(1000 + Math.floor(Math.random() * 9000));
        otpSection.classList.add('visible');
        sendOtpBtn.textContent = 'Resend';
        sendOtpBtn.style.opacity = '0.6';

        const tip = document.createElement('div');
        tip.style.cssText = 'position:fixed;top:90px;right:24px;background:var(--bg-card);border:1px solid var(--border-glow);border-radius:var(--radius-md);padding:16px 20px;z-index:1500;animation:fadeInDown 0.3s var(--ease-out);box-shadow:var(--shadow-glow);';
        tip.innerHTML = `<div style="font-size:0.8rem;color:var(--text-muted)">Demo OTP Code:</div><div style="font-family:var(--font-display);font-size:1.5rem;font-weight:800;color:var(--blood-light);letter-spacing:4px">${otpCode}</div>`;
        document.body.appendChild(tip);
        setTimeout(() => { tip.style.animation = 'fadeIn 0.3s ease reverse'; setTimeout(() => tip.remove(), 300); }, 5000);
    });

    otpSection.querySelectorAll('.otp-input').forEach((inp, i, arr) => {
        inp.addEventListener('input', () => {
            if (inp.value && i < arr.length - 1) arr[i + 1].focus();
        });
        inp.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && !inp.value && i > 0) arr[i - 1].focus();
        });
    });

    verifyOtpBtn.addEventListener('click', () => {
        const entered = Array.from(otpSection.querySelectorAll('.otp-input')).map(i => i.value).join('');
        if (entered === otpCode) {
            emailVerified = true;
            emailBadge.style.display = 'inline-flex';
            otpSection.classList.remove('visible');
            document.getElementById('donor-email').disabled = true;
            sendOtpBtn.style.display = 'none';
            verifyOtpBtn.textContent = '✅ Verified';
            verifyOtpBtn.disabled = true;
        } else {
            verifyOtpBtn.style.animation = 'pulse 0.3s ease';
            setTimeout(() => verifyOtpBtn.style.animation = '', 300);
            otpSection.querySelectorAll('.otp-input').forEach(i => i.value = '');
            otpSection.querySelectorAll('.otp-input')[0].focus();
        }
    });

    // Form submission
    document.getElementById('enroll-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = document.getElementById('enroll-submit-btn');
        const originalBtnText = submitBtn.innerHTML;

        const name = document.getElementById('donor-name').value.trim();
        const age = parseInt(document.getElementById('donor-age').value, 10);
        const gender = document.getElementById('donor-gender').value;
        const bloodGroup = document.getElementById('donor-blood-group').value;
        const weight = parseInt(document.getElementById('donor-weight').value, 10);
        const phone = document.getElementById('donor-phone').value.trim();
        const email = document.getElementById('donor-email').value.trim();
        const hemoglobin = document.getElementById('donor-hemoglobin').value;
        const consent = document.getElementById('donor-consent').checked;

        let valid = true;
        if (!name) { showError('err-donor-name', 'donor-name'); valid = false; }
        if (!age || age < 18 || age > 65) { showError('err-donor-age', 'donor-age'); valid = false; }
        if (!gender) { showError('err-donor-gender', 'donor-gender'); valid = false; }
        if (!bloodGroup) {
            showError('err-donor-blood-group', 'donor-blood-group');
            valid = false;
        } else if (campaign.blood_groups_needed && campaign.blood_groups_needed.length > 0 && !campaign.blood_groups_needed.includes(bloodGroup)) {
            const errEl = document.getElementById('err-donor-blood-group');
            if (errEl) errEl.innerText = `Required: ${campaign.blood_groups_needed.join(', ')}`;
            showError('err-donor-blood-group', 'donor-blood-group');
            setTimeout(() => { if (errEl) errEl.innerText = 'Please select blood group'; }, 3000);
            valid = false;
        }
        if (!weight || weight < 50) { showError('err-donor-weight', 'donor-weight'); valid = false; }
        if (!phone) { showError('err-donor-phone', 'donor-phone'); valid = false; }
        if (!email || !email.includes('@')) { showError('err-donor-email', 'donor-email'); valid = false; }
        if (!consent) { showError('err-donor-consent', 'donor-consent'); valid = false; }

        if (!valid) {
            console.warn('Enrollment form validation failed');
            // Scroll to the first visible error
            const firstError = document.querySelector('.form-error.visible');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        if (!emailVerified) {
            console.warn('Enrollment blocked: Email not verified');
            alert('Please verify your email address before enrolling.');
            const emailInputScroll = document.getElementById('donor-email');
            if (emailInputScroll) emailInputScroll.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '⌛ Checking status...';

        try {
            // Check if already enrolled
            const existingDonors = await Store.getDonorsByCampaign(campaignId);
            const isAlreadyEnrolled = existingDonors.some(d => d.email.toLowerCase() === email.toLowerCase());

            if (isAlreadyEnrolled) {
                alert('You are already enrolled in this campaign!');
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
                return;
            }

            submitBtn.innerHTML = '⌛ Enrolling...';
            const donorData = {
                campaign_id: campaignId,
                full_name: name,
                age,
                gender,
                blood_group: bloodGroup,
                weight,
                phone,
                email,
                hemoglobin: parseFloat(hemoglobin) || null,
                last_donation: document.getElementById('donor-last-donation').value || null,
                medical_conditions: document.getElementById('donor-medical').value.trim() || 'None reported',
                emergency_contact: document.getElementById('donor-emergency').value.trim() || ''
            };

            console.log("Enroll: submitting donor data", donorData);
            const donor = await Store.addDonor(donorData);

            if (donor) {
                console.log("Enroll: success, showing splash");
                showSuccess('Enrollment Successful! 🎉', `Thank you, ${name}! You have been successfully enrolled for this campaign.`, campaignId);
            } else {
                throw new Error("Failed to enroll. No data returned.");
            }
        } catch (error) {
            console.error("Enroll: error", error);
            alert('Enrolling failed: ' + (error.message || 'Please try again.'));
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    });

    Animations.initRipples();
}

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
