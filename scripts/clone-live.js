const https = require('https');
const fs = require('fs');
const path = require('path');

const urls = [
    { url: 'https://bloodline-web.vercel.app/admin', file: 'admin.html' },
    { url: 'https://bloodline-web.vercel.app/src/pages/admin.js', file: 'src/pages/admin.js' },
    { url: 'https://bloodline-web.vercel.app/src/style.css', file: 'src/style.css' },
    { url: 'https://bloodline-web.vercel.app/src/custom-styles.css', file: 'src/custom-styles.css' },
    { url: 'https://bloodline-web.vercel.app/src/pages/auth-v2.js', file: 'src/pages/auth-v2.js' },
    { url: 'https://bloodline-web.vercel.app/index.html', file: 'index.html' }
];

urls.forEach(({ url, file }) => {
    https.get(url, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            const tempFilePath = path.join(__dirname, '.tmp', file.replace(/\//g, '_'));
            if (!fs.existsSync(path.join(__dirname, '.tmp'))) {
                fs.mkdirSync(path.join(__dirname, '.tmp'));
            }
            fs.writeFileSync(tempFilePath, data);

            // Fix: Go up one directory to the project root
            const localFilePath = path.join(__dirname, '..', file);

            // Ensure the directory exists (e.g. src/pages)
            const dir = path.dirname(localFilePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

            if (fs.existsSync(localFilePath)) {
                const localData = fs.readFileSync(localFilePath, 'utf8');
                if (data.length !== localData.length || data !== localData) {
                    console.log(`Difference found in ${file}. Live: ${data.length}, Local: ${localData.length}`);
                    fs.writeFileSync(localFilePath, data);
                } else {
                    console.log(`Match for ${file}: ${data.length}`);
                }
            } else {
                console.log(`New file ${file}`);
                fs.writeFileSync(localFilePath, data);
            }
        });
    });
});
