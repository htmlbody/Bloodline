document.addEventListener('DOMContentLoaded', () => {
    // ---- DOM Elements ----
    const roleSelection = document.getElementById('role-selection');
    const authSection = document.getElementById('auth-section');
    const successSplash = document.getElementById('success-splash');
    const roleCards = document.querySelectorAll('.role-card');
    const backToRoles = document.getElementById('back-to-roles');
    const roleBadge = document.getElementById('role-badge');
    const authForm = document.getElementById('login-form');
    const canvas = document.getElementById('particle-canvas');
    const tabBtns = document.querySelectorAll('.tab-btn');

    // ---- Transitions ----
    function switchSection(from, to) {
        from.classList.remove('active');
        setTimeout(() => {
            to.classList.add('active');
        }, 600);
    }

    roleCards.forEach(card => {
        card.addEventListener('click', () => {
            const role = card.dataset.role;
            roleBadge.innerText = role === 'donor' ? 'Donor' : 'Campaign Organizer';
            roleBadge.style.background = role === 'donor' ? 'rgba(255, 26, 26, 0.15)' : 'rgba(0, 128, 255, 0.15)';
            roleBadge.style.color = role === 'donor' ? '#ff1a1a' : '#0080ff';

            switchSection(roleSelection, authSection);
        });
    });

    backToRoles.addEventListener('click', () => {
        switchSection(authSection, roleSelection);
    });

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const mode = btn.dataset.mode;
            document.getElementById('auth-title').innerText = mode === 'login' ? 'Welcome Back' : 'Create Account';
            document.getElementById('auth-subtitle').innerText = mode === 'login'
                ? 'Please enter your credentials to login.'
                : 'Join the BloodLine network to start saving lives.';
            document.querySelector('.submit-text').innerText = mode === 'login' ? 'Sign In' : 'Sign Up';
        });
    });

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        switchSection(authSection, successSplash);

        // Auto-redirect or reset after 3 seconds
        setTimeout(() => {
            switchSection(successSplash, roleSelection);
        }, 4000);
    });

    // ---- Canvas Particles ----
    const ctx = canvas.getContext('2d');
    let particles = [];
    const particleCount = 40;

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 1 + 0.5;
            this.opacity = Math.random() * 0.5 + 0.2;
        }
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            if (this.y > canvas.height) this.reset();
        }
        draw() {
            ctx.fillStyle = `rgba(255, 26, 26, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }

    initParticles();
    animate();

    window.addEventListener('resize', initParticles);
});
