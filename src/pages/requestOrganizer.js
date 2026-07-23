/* ================================================
   APPLICATION FORM — For potential organizers
   ================================================ */

const QUIZ_QUESTIONS = [
    {
        q: "What is the ideal temperature range for storing blood immediately after collection?",
        options: ["0°C to 2°C", "2°C to 10°C", "15°C to 20°C", "Room Temperature"],
        answer: 1,
        hint: "Blood must be kept cool but not frozen to maintain quality."
    },
    {
        q: "Which piece of equipment is MANDATORY for safe waste disposal at a blood camp?",
        options: ["Standard Trash Can", "Paper Shredder", "Needle Cutter/Sharp Disposal", "Plastic Bags"],
        answer: 2,
        hint: "Infectious waste and sharps require specialized disposal for safety."
    },
    {
        q: "What is the minimum target of donors for a 3-hour camp to ensure feasibility?",
        options: ["10-20 donors", "30-40 donors", "50-70 donors", "100+ donors"],
        answer: 2,
        hint: "Feasibility depends on having a steady flow of donors to justify the mobile unit."
    },
    {
        q: "What is the maximum shelf life for Red Blood Cells when stored correctly?",
        options: ["7 days", "21 days", "42 days", "90 days"],
        answer: 2,
        hint: "Red cells have a limited life span even in specialized refrigerators."
    },
    {
        q: "At what temperature and condition should Platelets be stored?",
        options: ["4°C in a fridge", "Frozen at -20°C", "Room temp (20-24°C) with constant agitation", "In a dark cooler box"],
        answer: 2,
        hint: "Platelets are unique and require movement to remain viable."
    }
];

let currentQuizStep = 0;

async function renderRequestOrganizerPage() {
    const app = document.getElementById('app');

    app.innerHTML = `
        <style>
            body.auth-is-active { overflow-y: auto !important; overflow-x: hidden !important; }
            .auth-is-active #app { 
                padding: 40px 20px !important; 
                height: auto !important;
                min-height: 100vh !important;
                display: flex !important; 
                flex-direction: column !important;
                align-items: center !important; 
                justify-content: flex-start !important; 
                overflow: visible !important;
            }
            .auth-is-active .btn { padding: 8px 16px !important; font-size: 0.85rem !important; }
            
            #org-request-card { margin-bottom: 40px; margin-top: 20px; }
            
            .quiz-option {
                background: rgba(255, 255, 255, 0.03);
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-radius: 12px;
                padding: 16px;
                color: var(--text-secondary);
                cursor: pointer;
                transition: all 0.2s ease;
                text-align: left;
                width: 100%;
                margin-bottom: 12px;
                font-size: 0.9rem;
            }
            .quiz-option:hover {
                background: rgba(255, 255, 255, 0.06);
                border-color: var(--blood-light);
                color: white;
                transform: translateX(5px);
            }
            .quiz-progress {
                height: 4px;
                background: rgba(255,255,255,0.05);
                border-radius: 2px;
                margin-bottom: 24px;
                overflow: hidden;
            }
            .quiz-progress-bar {
                height: 100%;
                background: linear-gradient(90deg, var(--blood-light), #ff4d4d);
                width: 0%;
                transition: width 0.4s ease;
            }
            
            /* Failure Splash */
            #fail-splash {
                position: fixed;
                top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(10, 10, 15, 0.9);
                backdrop-filter: blur(20px);
                z-index: 2000;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }
        </style>

        <div id="preview-bg">
            <canvas id="particle-canvas"></canvas>
            <div class="glow-orb orb-1"></div>
            <div class="glow-orb orb-2"></div>
            <div class="glow-orb orb-3"></div>
        </div>

        <div id="org-request-card" class="glass-card animate-scale-in" style="max-width: 600px; width: 100%; padding: 40px; position: relative; z-index: 10;">
            <button class="btn-back" onclick="window.location.hash='#/auth'" style="position: absolute; top: 20px; left: 20px; background: none; border: none; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; gap: 8px;">
                <i class="fa-solid fa-arrow-left"></i> Back
            </button>

            <!-- 1. QUIZ SECTION -->
            <div id="quiz-container">
                <div class="section-tag" style="margin-top: 20px;">Safety Verification</div>
                <h2 class="feature-title" style="margin-bottom: 12px;">Organizer Knowledge Test</h2>
                <p style="color: var(--text-secondary); margin-bottom: 24px; font-size: 0.9rem;">
                    To protect donors and maintain blood quality, all organizers must demonstrate basic healthcare knowledge. You must answer all 5 questions correctly to proceed.
                </p>
                
                <div class="quiz-progress">
                    <div id="quiz-bar" class="quiz-progress-bar"></div>
                </div>

                <div id="quiz-content">
                    <!-- Dynamic Content -->
                </div>
            </div>

            <!-- 2. FORM SECTION (Hidden) -->
            <div id="form-container" style="display: none;">
                <div class="section-tag" style="margin-top: 20px; background: rgba(74, 222, 128, 0.1); color: #4ade80; border-color: rgba(74, 222, 128, 0.2);">Verified Expert ✅</div>
                <h2 class="feature-title" style="margin-bottom: 12px;">Official Application</h2>
                <p style="color: var(--text-secondary); margin-bottom: 32px;">
                    Great job! You've passed the safety check. Please complete your application details.
                </p>

                <form id="org-request-form" style="display: flex; flex-direction: column; gap: 24px; text-align: left;">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="req-name" required placeholder="John Doe">
                    </div>
                    <div class="form-group">
                        <label>Organization Name</label>
                        <input type="text" id="req-org" required placeholder="City Blood Bank / NGO Name">
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        <div class="form-group">
                            <label>Email Address</label>
                            <input type="email" id="req-email" required placeholder="john@example.com">
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <input type="tel" id="req-phone" required placeholder="+91 98765 43210">
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Purpose of Request</label>
                        <textarea id="req-purpose" rows="4" required placeholder="Tell us why you want to use BloodLine as an organizer..."></textarea>
                    </div>
                    <button type="submit" id="btn-submit-req" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 10px;">
                        🚀 Submit Application
                    </button>
                </form>
            </div>

            <div id="req-status" style="margin-top: 20px; text-align: center; display: none;"></div>
        </div>

        <!-- FAILURE SPLASH -->
        <div id="fail-splash">
            <div class="glass-card animate-scale-in" style="max-width: 500px; padding: 40px; text-align: center; border-color: rgba(230, 57, 70, 0.3);">
                <div style="width: 80px; height: 80px; background: rgba(230, 57, 70, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; font-size: 2rem;">🛡️</div>
                <h2 style="color: white; margin-bottom: 16px;">Safety Knowledge Required</h2>
                <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 32px;">
                    Organizing a blood camp involves critical medical responsibilities. That answer wasn't quite right.
                    <br><br>
                    Don't worry! You can still save lives by **contacting a local hospital** to host your camp or support their existing infrastructure.
                </p>
                <div style="display: flex; flex-direction: column; gap: 12px;">
                    <button id="btn-find-hospitals" class="btn btn-primary" style="padding: 14px;">🏥 Find Nearby Hospitals</button>
                    <button onclick="location.reload()" class="btn btn-secondary" style="border: none; background: none; color: var(--text-muted);">Try Quiz Again</button>
                </div>
            </div>
        </div>
    `;

    initParticles();
    renderQuizStep();

    const form = document.getElementById('org-request-form');
    form.addEventListener('submit', handleRequestSubmit);
}

function renderQuizStep() {
    const content = document.getElementById('quiz-content');
    const bar = document.getElementById('quiz-bar');
    const q = QUIZ_QUESTIONS[currentQuizStep];

    bar.style.width = `${(currentQuizStep / QUIZ_QUESTIONS.length) * 100}%`;

    content.innerHTML = `
        <div class="animate-fade-in">
            <h3 style="color: white; font-size: 1.1rem; margin-bottom: 20px; line-height: 1.4;">
                <span style="color: var(--blood-light); font-weight: 800; margin-right: 8px;">0${currentQuizStep + 1}.</span>
                ${q.q}
            </h3>
            <div id="quiz-options-list">
                ${q.options.map((opt, i) => `
                    <button class="quiz-option" onclick="handleSelectOption(${i})">${opt}</button>
                `).join('')}
            </div>
        </div>
    `;
}

window.handleSelectOption = function (index) {
    const q = QUIZ_QUESTIONS[currentQuizStep];
    if (index === q.answer) {
        currentQuizStep++;
        if (currentQuizStep >= QUIZ_QUESTIONS.length) {
            // Success
            document.getElementById('quiz-bar').style.width = '100%';
            setTimeout(() => {
                document.getElementById('quiz-container').style.display = 'none';
                document.getElementById('form-container').style.display = 'block';
            }, 600);
        } else {
            renderQuizStep();
        }
    } else {
        // Failure
        showFailureSplash();
    }
}

function showFailureSplash() {
    const splash = document.getElementById('fail-splash');
    splash.style.display = 'flex';

    document.getElementById('btn-find-hospitals').onclick = () => {
        splash.style.display = 'none';
        // Use a small delay for a smoother visual transition
        setTimeout(() => {
            // Force a full hash change to ensure listeners catch it
            window.location.href = window.location.origin + window.location.pathname + '#/auth?action=find-hospitals';
        }, 100);
    };
}

async function handleRequestSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-submit-req');
    const status = document.getElementById('req-status');

    const email = document.getElementById('req-email').value;
    const phone = document.getElementById('req-phone').value;


    const formData = {
        full_name: document.getElementById('req-name').value,
        organization: document.getElementById('req-org').value,
        email: email,
        phone: phone,
        purpose: document.getElementById('req-purpose').value
    };

    try {
        btn.disabled = true;
        btn.textContent = 'Processing...';



        // Save the Request
        await Store.addOrganizerRequest(formData);

        status.style.display = 'block';
        status.innerHTML = `
            <div class="glass-card" style="background: rgba(74, 222, 128, 0.1); border: 1px solid rgba(74, 222, 128, 0.2); padding: 20px;">
                <h3 style="color: #4ade80; margin-bottom: 10px;">✅ Application Sent Successfully!</h3>
                <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 20px;">
                    Your application for <strong>${email}</strong> has been received. Once approved by the administration, you will receive your login credentials.
                </p>
                <div style="display: flex; justify-content: center;">
                    <button class="btn btn-secondary btn-sm" onclick="window.location.hash='#/'">Return Home</button>
                </div>
            </div>
        `;
        document.getElementById('org-request-form').style.display = 'none';

    } catch (error) {
        console.error('Submission error:', error);
        btn.disabled = false;
        btn.textContent = 'Retry Submission';
        status.style.display = 'block';
        status.innerHTML = `<p style="color: #ff6b6b;">❌ Submission failed: ${error.message}</p>`;
    }
}

// Minimal Particle System for Background (Matching auth-v2.js)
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
