cat > /root/navegador/traffic-generator.js << 'EOF'
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const urls = [
    'https://www.avisonline.store/',
    'https://www.avisonline.store/anuncios',
    'https://www.avisonline.store/nosotros',
    'https://www.avisonline.store/contactanos'
];

const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
];

const logFile = path.join(__dirname, 'traffic-log.txt');

function writeLog(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    console.log(message);
    fs.appendFileSync(logFile, logMessage);
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function simulateUser(userId) {
    let browser;
    try {
        writeLog(`🚀 Usuario #${userId} iniciando navegación...`);
        
        browser = await puppeteer.launch({
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--no-first-run',
                '--no-zygote',
                '--single-process',
                '--disable-gpu'
            ]
        });
        
        const page = await browser.newPage();
        
        const userAgent = userAgents[randomInt(0, userAgents.length - 1)];
        await page.setUserAgent(userAgent);
        
        await page.setViewport({
            width: randomInt(1200, 1920),
            height: randomInt(800, 1080)
        });
        
        const mainUrl = urls[0] + `?utm_source=test&utm_medium=bot&utm_campaign=sim${userId}`;
        writeLog(`📄 Usuario #${userId} visitando: ${mainUrl}`);
        
        await page.goto(mainUrl, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });

        await wait(randomInt(3000, 8000));
        
        const pagesToVisit = randomInt(1, 3);
        for (let i = 0; i < pagesToVisit; i++) {
            const nextUrl = urls[randomInt(1, urls.length - 1)];
            writeLog(`📄 Usuario #${userId} visitando: ${nextUrl}`);
            
            await page.goto(nextUrl, {
                waitUntil: 'networkidle2',
                timeout: 30000
            });
            
            await page.evaluate(() => {
                window.scrollTo(0, Math.random() * document.body.scrollHeight);
            });
            
            await wait(randomInt(2000, 6000));
        }
        
        writeLog(`✅ Usuario #${userId} terminó navegación exitosamente`);
        
    } catch (error) {
        writeLog(`❌ Usuario #${userId} error: ${error.message}`);
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

async function main() {
    writeLog('🎯 Iniciando generación de tráfico...');
    
    const totalUsers = 5;
    const timeWindow = 10 * 60 * 1000;
    
    writeLog(`📊 Programando ${totalUsers} usuarios en los próximos 10 minutos`);
    
    for (let i = 0; i < totalUsers; i++) {
        const delay = randomInt(0, timeWindow);
        const delayMinutes = (delay / 60000).toFixed(2);
        
        writeLog(`⏰ Usuario #${i + 1} programado para ${delayMinutes} minutos`);
        
        setTimeout(() => {
            simulateUser(i + 1).catch(error => {
                writeLog(`💥 Error crítico usuario #${i + 1}: ${error.message}`);
            });
        }, delay);
    }
    
    writeLog('🚀 Todos los usuarios programados');
}

main().catch(error => {
    console.error('💥 Error fatal:', error.message);
    process.exit(1);
});
EOF
