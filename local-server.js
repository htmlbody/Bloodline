const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = __dirname;

const server = http.createServer((req, res) => {
    // Parse URL to ignore query strings and hash
    const urlPath = req.url.split('?')[0].split('#')[0];
    let filePath;

    // Apply Vercal-like rewrites
    if (urlPath === '/' || urlPath === '') {
        filePath = '/index.html';
    } else if (urlPath.startsWith('/admin')) {
        filePath = '/admin.html';
    } else {
        filePath = urlPath;
    }

    let extname = path.extname(filePath);
    let contentType = 'text/plain';

    // Set appropriate content types
    switch (extname) {
        case '.html': contentType = 'text/html'; break;
        case '.js': contentType = 'text/javascript'; break;
        case '.css': contentType = 'text/css'; break;
        case '.json': contentType = 'application/json'; break;
        case '.png': contentType = 'image/png'; break;
        case '.jpg': case '.jpeg': contentType = 'image/jpeg'; break;
        case '.ico': contentType = 'image/x-icon'; break;
        case '.svg': contentType = 'image/svg+xml'; break;
        default: if (!extname) contentType = 'text/html'; break;
    }

    // Rewrite any route without an extension to index.html (SPA routing fallback)
    if (!extname && !urlPath.startsWith('/admin')) {
        filePath = '/index.html';
        contentType = 'text/html';
    }

    const fullPath = path.join(PUBLIC_DIR, filePath);

    fs.readFile(fullPath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                // If file doesn't exist, fallback to index.html mimicking the SPA Catch-All
                fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (err, indexContent) => {
                    if (err) {
                        res.writeHead(500);
                        res.end(`Server Error: ${err.code}`);
                    } else {
                        res.writeHead(200, { 'Content-Type': 'text/html' });
                        res.end(indexContent, 'utf-8');
                    }
                });
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${err.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`\n=========================================`);
    console.log(`🌟 BloodLine Server is running successfully!`);
    console.log(`=========================================`);
    console.log(`➡️  Main Website : http://localhost:${PORT}/#/auth`);
    console.log(`➡️  Admin Page   : http://localhost:${PORT}/admin`);
    console.log(`=========================================\n`);
    console.log(`Press Ctrl+C to stop the server.`);
});
