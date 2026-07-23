/* ================================================
   ANIMATIONS — Scroll observers, particles, counters
   ================================================ */
const Animations = (() => {
    // Intersection Observer for scroll-triggered animations
    function initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // Stop observing once visible to save CPU
                    observer.unobserve(entry.target);
                    // Count-up animation for numbers
                    const countEls = entry.target.querySelectorAll('[data-count]');
                    countEls.forEach(el => animateCounter(el));
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px 100px 0px' });

        const targets = document.querySelectorAll('.animate-on-scroll');
        targets.forEach(el => observer.observe(el));

        // Safety fallback: Reveal everything if observer takes too long
        setTimeout(() => {
            targets.forEach(el => el.classList.add('visible'));
        }, 1500);

        return observer;
    }

    // Animate number counting up
    function animateCounter(el) {
        if (el.dataset.counted) return;
        el.dataset.counted = 'true';
        const target = parseInt(el.dataset.count, 10);
        const duration = 2000;
        const start = performance.now();
        const formatter = el.dataset.format === 'comma' ?
            (n) => n.toLocaleString('en-IN') : (n) => n.toString();

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            const current = Math.floor(eased * target);
            el.textContent = formatter(current);
            if (progress < 1) requestAnimationFrame(update);
            else el.textContent = formatter(target);
        }
        requestAnimationFrame(update);
    }

    // Blood drop particle canvas
    function initParticles(canvasEl) {
        if (!canvasEl) return;
        const ctx = canvasEl.getContext('2d', { alpha: true });
        let w, h;
        let particles = [];
        const PARTICLE_COUNT = 30; // Slightly reduced for performance
        let animationId = null;
        let isVisible = false;

        // Pre-render blood drop to offscreen canvas
        const offscreen = document.createElement('canvas');
        const octx = offscreen.getContext('2d');
        const size = 20; // max size buffer
        offscreen.width = size * 2;
        offscreen.height = size * 3;

        function renderDropTemplate() {
            octx.clearRect(0, 0, offscreen.width, offscreen.height);
            const cx = offscreen.width / 2;
            const cy = offscreen.height / 2;
            const s = 8;
            octx.fillStyle = '#e63946';
            octx.beginPath();
            octx.moveTo(cx, cy - s * 1.5);
            octx.bezierCurveTo(cx - s, cy - s * 0.5, cx - s, cy + s * 0.5, cx, cy + s);
            octx.bezierCurveTo(cx + s, cy + s * 0.5, cx + s, cy - s * 0.5, cx, cy - s * 1.5);
            octx.fill();
            // Highlight
            octx.fillStyle = 'rgba(255, 107, 122, 0.5)';
            octx.beginPath();
            octx.arc(cx - s * 0.2, cy - s * 0.3, s * 0.25, 0, Math.PI * 2);
            octx.fill();
        }

        function resize() {
            w = canvasEl.width = canvasEl.parentElement.clientWidth;
            h = canvasEl.height = canvasEl.parentElement.clientHeight;
        }

        function createParticle() {
            return {
                x: Math.random() * w,
                y: Math.random() * h - h,
                scale: 0.4 + Math.random() * 0.8,
                speed: 0.5 + Math.random() * 1.5,
                opacity: 0.1 + Math.random() * 0.4,
                wobble: Math.random() * Math.PI * 2,
                wobbleSpeed: 0.01 + Math.random() * 0.02
            };
        }

        function init() {
            resize();
            renderDropTemplate();
            particles = [];
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                const p = createParticle();
                p.y = Math.random() * h;
                particles.push(p);
            }
        }

        function animate() {
            if (!isVisible) return;
            ctx.clearRect(0, 0, w, h);

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.y += p.speed;
                p.wobble += p.wobbleSpeed;
                p.x += Math.sin(p.wobble) * 0.5;

                if (p.y > h + 20) {
                    p.y = -20;
                    p.x = Math.random() * w;
                }

                ctx.globalAlpha = p.opacity;
                const drawW = offscreen.width * p.scale;
                const drawH = offscreen.height * p.scale;
                ctx.drawImage(offscreen, p.x - drawW / 2, p.y - drawH / 2, drawW, drawH);
            }
            animationId = requestAnimationFrame(animate);
        }

        // Only animate when visible to save CPU/GPU
        const observer = new IntersectionObserver((entries) => {
            isVisible = entries[0].isIntersecting;
            if (isVisible && !animationId) {
                animate();
            } else if (!isVisible && animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        }, { threshold: 0.01 });

        observer.observe(canvasEl);

        // Debounce resize to prevent excessive layout recalculations
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(resize, 100);
        });
        init();
    }

    // Ripple effect on buttons
    function addRipple(e) {
        const btn = e.currentTarget;
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';
        ripple.style.left = (e.clientX - rect.left) + 'px';
        ripple.style.top = (e.clientY - rect.top) + 'px';
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }

    function initRipples() {
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', addRipple);
        });
    }

    // Stagger animation helper
    function staggerIn(selector, delay = 80) {
        const els = document.querySelectorAll(selector);
        els.forEach((el, i) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            setTimeout(() => {
                el.style.transition = `all 0.5s var(--ease-out)`;
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, i * delay);
        });
    }

    return { initScrollAnimations, animateCounter, initParticles, initRipples, staggerIn };
})();
