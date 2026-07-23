/* ================================================
   CHARTS — Lightweight Canvas charts
   ================================================ */
const Charts = (() => {

    const COLORS = [
        '#e63946', '#ff6b7a', '#a4161a', '#ff4d5a',
        '#f87171', '#fbbf24', '#60a5fa', '#4ade80',
        '#c084fc', '#fb923c', '#2dd4bf', '#f472b6'
    ];

    // Bar chart
    function drawBarChart(canvasEl, data, options = {}) {
        if (!canvasEl) return;
        const ctx = canvasEl.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvasEl.parentElement.getBoundingClientRect();
        canvasEl.width = rect.width * dpr;
        canvasEl.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;

        const labels = data.labels || [];
        const values = data.values || [];
        if (labels.length === 0) return;

        const maxVal = Math.max(...values, 1);
        const padding = { top: 20, right: 20, bottom: 50, left: 50 };
        const chartW = W - padding.left - padding.right;
        const chartH = H - padding.top - padding.bottom;
        const barWidth = Math.min(chartW / labels.length * 0.6, 40);
        const gap = chartW / labels.length;

        // Grid lines
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = padding.top + chartH * (1 - i / 4);
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(W - padding.right, y);
            ctx.stroke();

            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.font = '11px Inter';
            ctx.textAlign = 'right';
            ctx.fillText(Math.round(maxVal * i / 4), padding.left - 8, y + 4);
        }

        // Animated bars
        const animDuration = 1200;
        const startTime = performance.now();

        function animateBars(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / animDuration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            // Clear bars area only
            ctx.clearRect(padding.left, padding.top - 5, chartW + 5, chartH + 5);

            // Re-draw grid
            ctx.strokeStyle = 'rgba(255,255,255,0.05)';
            for (let i = 0; i <= 4; i++) {
                const y = padding.top + chartH * (1 - i / 4);
                ctx.beginPath();
                ctx.moveTo(padding.left, y);
                ctx.lineTo(W - padding.right, y);
                ctx.stroke();
            }

            values.forEach((val, i) => {
                const barH = (val / maxVal) * chartH * eased;
                const x = padding.left + i * gap + (gap - barWidth) / 2;
                const y = padding.top + chartH - barH;

                // Bar gradient
                const grad = ctx.createLinearGradient(x, y, x, y + barH);
                grad.addColorStop(0, COLORS[i % COLORS.length]);
                grad.addColorStop(1, 'rgba(230, 57, 70, 0.3)');

                // Bar shadow
                ctx.shadowColor = COLORS[i % COLORS.length];
                ctx.shadowBlur = 10;
                ctx.shadowOffsetY = 4;

                // Rounded rect
                const r = Math.min(barWidth / 2, 6);
                ctx.beginPath();
                ctx.moveTo(x + r, y);
                ctx.lineTo(x + barWidth - r, y);
                ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
                ctx.lineTo(x + barWidth, y + barH);
                ctx.lineTo(x, y + barH);
                ctx.lineTo(x, y + r);
                ctx.quadraticCurveTo(x, y, x + r, y);
                ctx.fillStyle = grad;
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.shadowOffsetY = 0;

                // Value on top
                if (eased > 0.5) {
                    ctx.fillStyle = 'rgba(255,255,255,0.8)';
                    ctx.font = 'bold 11px Inter';
                    ctx.textAlign = 'center';
                    ctx.fillText(val, x + barWidth / 2, y - 8);
                }
            });

            if (progress < 1) requestAnimationFrame(animateBars);
        }

        // Labels
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.font = '10px Inter';
        ctx.textAlign = 'center';
        labels.forEach((label, i) => {
            const x = padding.left + i * gap + gap / 2;
            ctx.save();
            ctx.translate(x, H - 8);
            ctx.rotate(-0.4);
            ctx.fillText(label, 0, 0);
            ctx.restore();
        });

        requestAnimationFrame(animateBars);
    }

    // Donut chart
    function drawDonutChart(canvasEl, data, options = {}) {
        if (!canvasEl) return;
        const ctx = canvasEl.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvasEl.parentElement.getBoundingClientRect();
        canvasEl.width = rect.width * dpr;
        canvasEl.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;

        const labels = data.labels || [];
        const values = data.values || [];
        const total = values.reduce((a, b) => a + b, 0) || 1;

        const cx = W / 2;
        const cy = H / 2 - 10;
        const outerR = Math.min(W, H) / 2 - 30;
        const innerR = outerR * 0.6;

        const animDuration = 1500;
        const startTime = performance.now();

        function animateDonut(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / animDuration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            ctx.clearRect(0, 0, W, H);

            let startAngle = -Math.PI / 2;
            values.forEach((val, i) => {
                const sliceAngle = (val / total) * Math.PI * 2 * eased;

                ctx.beginPath();
                ctx.arc(cx, cy, outerR, startAngle, startAngle + sliceAngle);
                ctx.arc(cx, cy, innerR, startAngle + sliceAngle, startAngle, true);
                ctx.closePath();
                ctx.fillStyle = COLORS[i % COLORS.length];
                ctx.shadowColor = COLORS[i % COLORS.length];
                ctx.shadowBlur = 8;
                ctx.fill();
                ctx.shadowBlur = 0;

                startAngle += sliceAngle;
            });

            // Center text
            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.font = 'bold 24px Outfit';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(Math.floor(total * eased), cx, cy - 6);
            ctx.font = '11px Inter';
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.fillText('Total Donors', cx, cy + 16);

            if (progress < 1) requestAnimationFrame(animateDonut);
        }

        requestAnimationFrame(animateDonut);

        // Legend below
        const legendY = cy + outerR + 20;
        ctx.font = '11px Inter';
        const cols = Math.min(labels.length, 4);
        const colW = W / cols;
        labels.forEach((label, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const lx = col * colW + 10;
            const ly = legendY + row * 20;

            ctx.fillStyle = COLORS[i % COLORS.length];
            ctx.beginPath();
            ctx.arc(lx + 5, ly + 5, 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.textAlign = 'left';
            ctx.fillText(`${label} (${values[i]})`, lx + 14, ly + 9);
        });
    }

    // Gauge ring
    function drawGaugeRing(canvasEl, value, max) {
        if (!canvasEl) return;
        const ctx = canvasEl.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const size = 180;
        canvasEl.width = size * dpr;
        canvasEl.height = size * dpr;
        ctx.scale(dpr, dpr);

        const cx = size / 2;
        const cy = size / 2;
        const r = size / 2 - 12;
        const lineW = 10;
        const pct = Math.min(value / (max || 1), 1);

        const animDuration = 1500;
        const startTime = performance.now();

        function animate(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / animDuration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const currentPct = pct * eased;

            ctx.clearRect(0, 0, size, size);

            // Background ring
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255,255,255,0.06)';
            ctx.lineWidth = lineW;
            ctx.stroke();

            // Filled ring
            const startAngle = -Math.PI / 2;
            const endAngle = startAngle + currentPct * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(cx, cy, r, startAngle, endAngle);
            ctx.strokeStyle = pct > 0.7 ? '#4ade80' : (pct > 0.4 ? '#fbbf24' : '#e63946');
            ctx.lineWidth = lineW;
            ctx.lineCap = 'round';
            ctx.shadowColor = ctx.strokeStyle;
            ctx.shadowBlur = 12;
            ctx.stroke();
            ctx.shadowBlur = 0;

            if (progress < 1) requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }

    return { drawBarChart, drawDonutChart, drawGaugeRing, COLORS };
})();
