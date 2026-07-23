/**
 * Dynamically animated SVG Favicon for Chromium browsers.
 * This cycles through multiple generated SVG frames.
 */
document.addEventListener("DOMContentLoaded", () => {
    const link = document.querySelector("link[rel*='icon']") || document.createElement('link');
    link.type = 'image/svg+xml';
    link.rel = 'icon';
    if (!link.parentNode) document.head.appendChild(link);

    // We'll generate 8 frames for a smooth float and glow pulse
    const frames = [];
    const frameCount = 8;

    for (let i = 0; i < frameCount; i++) {
        // Sine wave for smooth oscillating animation
        const progress = (i / frameCount) * Math.PI * 2;
        const floatOffset = Math.sin(progress) * 2; // moves between -2 and 2
        const glowOpacity = 0.5 + Math.sin(progress) * 0.4; // between 0.1 and 0.9
        const glowRadius = 32 + Math.sin(progress) * 8; // between 24 and 40

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#2a2a2d" />
              <stop offset="100%" stop-color="#121212" />
            </linearGradient>
            <radialGradient id="glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ff0000" stop-opacity="${glowOpacity.toFixed(2)}" />
              <stop offset="100%" stop-color="#ff0000" stop-opacity="0" />
            </radialGradient>
            <linearGradient id="dropGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FF4D4D" />
              <stop offset="100%" stop-color="#B30000" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" rx="22" fill="url(#bgGradient)" />
          <circle cx="50" cy="55" r="${glowRadius.toFixed(1)}" fill="url(#glow)" />
          <g transform="translate(18, ${15 + floatOffset}) scale(2.6)">
            <path fill="url(#dropGradient)" d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            <path fill="#ffffff" opacity="0.3" d="M10 7a4 4 0 0 1 4 4 1 1 0 0 0-2 0 2 2 0 0 0-2-2 1 1 0 0 0 0-2z" />
          </g>
        </svg>`;

        // Encode the SVG properly to be used as a data URI
        const encoded = "data:image/svg+xml," + encodeURIComponent(svg.replace(/\n/g, '').replace(/  +/g, ' '));
        frames.push(encoded);
    }

    let frameIndex = 0;
    setInterval(() => {
        link.href = frames[frameIndex];
        frameIndex = (frameIndex + 1) % frames.length;
    }, 150); // 150ms updates for smooth loop without throttling by browser
});
