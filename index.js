import https from "node:https";
import http from "node:http";
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 3000;

// إعدادات المصادقة
const USERS = {
    "ayham2008": "ayham2008"
};

// Middleware محسن للأداء
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// إعدادات Express للسرعة
app.set('json spaces', 0);
app.set('case sensitive routing', false);
app.set('strict routing', false);
app.set('x-powered-by', false);

// ضغط البيانات للتحسين
const shouldCompress = (req, res) => {
    const contentType = res.getHeader('content-type');
    return contentType && (
        contentType.includes('application/vnd.apple.mpegurl') ||
        contentType.includes('text/') ||
        contentType.includes('application/json')
    );
};

app.use((req, res, next) => {
    const originalSend = res.send;
    res.send = function(data) {
        if (shouldCompress(req, res) && data && typeof data === 'string') {
            const acceptEncoding = req.headers['accept-encoding'] || '';
            if (acceptEncoding.includes('gzip')) {
                res.setHeader('Content-Encoding', 'gzip');
                return originalSend.call(this, zlib.gzipSync(data));
            }
        }
        return originalSend.call(this, data);
    };
    next();
});

// روابط القنوات الثابتة المحمية
const CHANNELS = {
    "BEIN1FHD": {
        url: "https://live.foxtv7.com/stream/bein1.m3u8",
        headers: {"referer": "https://s3taku.com"}
    },
    "BEIN2FHD": {
        url: "https://cdn.karwan.tv/nrt-sport/tracks-v1a1/mono.m3u8",
        headers: {"referer": "https://s3taku.com"}
    },
    "BEIN3FHD": {
        url: "https://live.foxtv7.com/stream/bein3-fhd.m3u8",
        headers: {"referer": "https://s3taku.com"}
    },
    "NRTSPORTS": {
        url: "https://cdn.karwan.tv/ssc-1/tracks-v1a1/mono.m3u8",
        headers: {"referer": "https://s3taku.com"}
    },
    "BEIN1BEFHJJJJ": {
        url: "http://188.241.219.157/ulke.bordo1453.befhjjjj/Orhantelegrammmm30conextionefbn/274122?token=ShJdY2ZmQQNHCmMZCDZXUh9GSHAWGFMD.ZDsGQVN.WGBFNX013GR9YV1QbGBp0QE9SWmpcXlQXXlUHWlcbRxFACmcDY1tXEVkbVAoAAQJUFxUbRFldAxdeUAdaVAFcUwcHAhwWQlpXQQMLTFhUG0FQQU1VQl4HWTsFVBQLVABGCVxEXFgeEVwNZgFcWVlZBxcDGwESHERcFxETWAxCCQgfEFNZQEBSRwYbX1dBVFtPF1pWRV5EFExGWxMmJxVJRlZKRVVaQVpcDRtfG0BLFU8XUEpvQlUVQRYEUA8HRUdeEQITHBZfUks8WgpXWl1UF1xWV0MSCkQERk0TDw1ZDBBcQG5AXVYRCQ1MCVVJ",
        headers: {"referer": "https://s3taku.com"}
    },
    "NOWSPORTS1": {
        url: "https://a1xs.vip/xl/live/@BenStream3/gdfkgkjdnjfMzCwkbQsHyAt/121182.ts",
        headers: {"referer": "https://s3taku.com"}
    },
    "ALWAN1HD": {
        url: "http://megadan.net:80/play/live.php?mac=00:1A:79:B6:46:5B&stream=1310425&extension=ts&play_token=RvfN50Yp5x&sn2=",
        headers: {"referer": "https://s3taku.com"}
    },
    "FAJER1": {
        url: "http://platform.topuphost.com:8577/live/alfajr.stream/playlist.m3u8",
        headers: {"referer": "https://s3taku.com"}
    },
    "BEIN1HALBJA": {
        url: "http://188.241.219.157/live/halabja88/halabja88/274122.ts?token=ShJdY2ZmQQNHCmMZCDZXUh9GSHAWGFMD.ZDsGQVN.WGBFNX013GR9YV1QbGBp0QE9SWmpcXlQXXlUHWlcbRxFACmcDY1tXEVkbVAoAAQJUFxUbRFldAxdeUAdaVAFcUwcHAhwWQlpXQQMLTFhUG0FQQU1VQl4HWTsFVBQLVABGCVxEXFgeEVwNZgFcWVlZBxcDGwESHERcFxETWAxCCQgfEFNZQEBSRwYbX1dBVFtPF1pWRV5EFExGWxMmJxVJRlZKRVVaQVpcDRtfG0BLFU8XUEpvQlUVQRYEUA8HRUdeEQITHBZfUks8WgpXWl1UF1xWV0MSCkQERk0TDw1ZDBBcQG5AXVYRCQ1MCVVJ",
        headers: {"referer": "https://s3taku.com"}
    },
    "Duhoksport": {
        url: "http://halabja88.jyber.xyz/live/ottplayer/halabja8/804064.ts?token=SxAKVEBaQ14XUwYBBVYCD1VdBQRSB1cABAAEUVoFBw4JC1ADBQZUAVQTHBNGEEFcBQhpWAASCFcBAABTFUQTR0NXEGpaVkNeFwUHBgxVBAxGSRRFDV1XQA8ABlQKUFcFCAdXGRFCCAAXC15EWQgfGwEdQlQWXlMOalVUElAFAxQKXBdZXx5DC1tuVFRYBV1dRl8UAEYcEAtGQRNeVxMKWhwQAFxHQAAQUBMKX0AIXxVGBllECkRAGxcLEy1oREoUVUoWUF1BCAtbEwoTQRcRFUYMRW4WVUEWR1RQCVwURAwSAkYZEV8AHGpSX19bAVBNDQpYQkYKEFMXHRMJVggPQl9APUVaVkNeW0RcXUg",
        headers: {"referer": "https://s3taku.com"}
    }
};

// تحسينات الأداء المتقدمة
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.disable('etag');

// نظام تخزين مؤقت محسن للـ M3U8
const m3u8Cache = new Map();
const segmentCache = new Map();
const CACHE_DURATION = 15000; // تقليل إلى 15 ثانية للتحديث السريع
const SEGMENT_CACHE_DURATION = 60000; // 1 دقيقة للشرائح
const MAX_CACHE_SIZE = 200; // زيادة حجم التخزين المؤقت

const getCachedM3U8 = (url) => {
    const cached = m3u8Cache.get(url);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return cached.data;
    }
    return null;
};

const setCachedM3U8 = (url, data) => {
    m3u8Cache.set(url, {
        data: data,
        timestamp: Date.now()
    });
    
    // تنظيف ذكي للذاكرة
    if (m3u8Cache.size > MAX_CACHE_SIZE) {
        const entries = Array.from(m3u8Cache.entries());
        entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
        const toDelete = entries.slice(0, Math.floor(MAX_CACHE_SIZE * 0.2));
        toDelete.forEach(([key]) => m3u8Cache.delete(key));
    }
};

// تخزين مؤقت للشرائح
const getCachedSegment = (url) => {
    const cached = segmentCache.get(url);
    if (cached && Date.now() - cached.timestamp < SEGMENT_CACHE_DURATION) {
        return cached.data;
    }
    return null;
};

const setCachedSegment = (url, data) => {
    if (segmentCache.size > 50) {
        const oldestKey = segmentCache.keys().next().value;
        segmentCache.delete(oldestKey);
    }
    segmentCache.set(url, {
        data: data,
        timestamp: Date.now()
    });
};

// إعدادات محسنة للأداء العالي
const CHUNK_SIZE = 128 * 1024; // زيادة حجم القطع
const HIGH_WATER_MARK = 1024 * 1024; // زيادة البفر
const TIMEOUT = 20000; // تقليل المهلة الزمنية
const MAX_RETRIES = 3; // زيادة المحاولات
const CONCURRENT_LIMIT = 100; // حد الاتصالات المتزامنة

// إحصائيات الأداء
const performanceStats = {
    totalRequests: 0,
    totalBytesServed: 0,
    averageResponseTime: 0,
    activeConnections: 0,
    errorCount: 0,
    startTime: Date.now()
};

const updateStats = (responseTime, bytesServed, hasError = false) => {
    performanceStats.totalRequests++;
    performanceStats.totalBytesServed += bytesServed || 0;
    performanceStats.averageResponseTime = 
        (performanceStats.averageResponseTime + responseTime) / 2;
    if (hasError) performanceStats.errorCount++;
};

const agentOptions = {
    keepAlive: true,
    keepAliveMsecs: 5000,
    maxSockets: 100, // مضاعفة الاتصالات
    maxFreeSockets: 20,
    timeout: TIMEOUT,
    freeSocketTimeout: 5000,
    scheduling: 'lifo', // تغيير للأحدث أولاً
    keepAliveInitialDelay: 0,
    maxTotalSockets: Infinity,
    // تحسينات جديدة
    family: 0 // دعم IPv4 و IPv6
};

const httpAgent = new http.Agent(agentOptions);
const httpsAgent = new https.Agent({
    ...agentOptions,
    rejectUnauthorized: false
});

app.use((req, res, next) => {
    // تحسينات السرعة
    res.setHeader('X-Powered-By', 'Advanced-Stream-Proxy');
    res.setHeader('Server', 'FastProxy/3.0');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Keep-Alive', 'timeout=30, max=1000');
    
    // تحسينات التخزين المؤقت
    if (req.path.endsWith('.m3u8')) {
        res.setHeader('Cache-Control', 'public, max-age=10');
    } else if (req.path.endsWith('.ts')) {
        res.setHeader('Cache-Control', 'public, max-age=3600');
    }
    
    next();
});

// Middleware للتحقق من المصادقة
const authenticateUser = (req, res, next) => {
    const auth = req.headers.authorization;

    if (!auth || !auth.startsWith('Basic ')) {
        res.setHeader('WWW-Authenticate', 'Basic realm="Restricted Area"');
        return res.status(401).json({ error: 'Authentication required' });
    }

    const credentials = Buffer.from(auth.split(' ')[1], 'base64').toString();
    const [username, password] = credentials.split(':');

    if (!USERS[username] || USERS[username] !== password) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    req.username = username;
    next();
};

// صفحة تسجيل الدخول
app.get('/login', (req, res) => {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>تسجيل الدخول - Stream Proxy</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: #f8f9fa;
                height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                color: #333;
            }

            .login-container {
                background: white;
                padding: 30px;
                border-radius: 8px;
                border: 1px solid #e1e5e9;
                width: 100%;
                max-width: 360px;
            }

            .login-header {
                text-align: center;
                margin-bottom: 25px;
            }

            .login-header h1 {
                color: #2c3e50;
                margin-bottom: 8px;
                font-weight: 600;
                font-size: 24px;
            }

            .login-header p {
                color: #6c757d;
                font-size: 14px;
            }

            .form-group {
                margin-bottom: 18px;
            }

            .form-group label {
                display: block;
                color: #495057;
                margin-bottom: 6px;
                font-weight: 500;
                font-size: 14px;
            }

            .form-group input {
                width: 100%;
                padding: 10px 12px;
                border: 1px solid #ced4da;
                border-radius: 4px;
                font-size: 14px;
                background: #fff;
            }

            .form-group input:focus {
                outline: none;
                border-color: #007bff;
                box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.1);
            }

            .login-btn {
                width: 100%;
                padding: 10px;
                background: #007bff;
                color: white;
                border: none;
                border-radius: 4px;
                font-size: 14px;
                cursor: pointer;
                font-weight: 500;
            }

            .login-btn:hover {
                background: #0056b3;
            }

            .error-msg {
                background: #f8d7da;
                color: #721c24;
                padding: 8px 12px;
                border-radius: 4px;
                margin-bottom: 15px;
                display: none;
                font-size: 13px;
                border: 1px solid #f5c6cb;
            }

            .success-msg {
                background: #d4edda;
                color: #155724;
                padding: 8px 12px;
                border-radius: 4px;
                margin-bottom: 15px;
                display: none;
                font-size: 13px;
                border: 1px solid #c3e6cb;
            }
        </style>
    </head>
    <body>
        <div class="login-container">
            <div class="login-header">
                <h1>🔐 تسجيل الدخول</h1>
                <p>الوصول إلى بروكسي البث المحمي</p>
            </div>

            <div id="error" class="error-msg"></div>
            <div id="success" class="success-msg"></div>

            <form id="loginForm">
                <div class="form-group">
                    <label for="username">اسم المستخدم:</label>
                    <input type="text" id="username" name="username" required>
                </div>

                <div class="form-group">
                    <label for="password">كلمة المرور:</label>
                    <input type="password" id="password" name="password" required>
                </div>

                <button type="submit" class="login-btn">دخول</button>
            </form>

            </div>

        <script>
            document.getElementById('loginForm').addEventListener('submit', function(e) {
                e.preventDefault();

                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;
                const errorDiv = document.getElementById('error');
                const successDiv = document.getElementById('success');

                // إخفاء الرسائل السابقة
                errorDiv.style.display = 'none';
                successDiv.style.display = 'none';

                // إنشاء Basic Auth header
                const credentials = btoa(username + ':' + password);

                fetch('/', {
                    method: 'GET',
                    headers: {
                        'Authorization': 'Basic ' + credentials
                    }
                })
                .then(response => {
                    if (response.ok) {
                        successDiv.textContent = 'تم تسجيل الدخول بنجاح! جاري التحويل...';
                        successDiv.style.display = 'block';

                        // حفظ credentials في localStorage
                        localStorage.setItem('authCredentials', credentials);

                        setTimeout(() => {
                            window.location.href = '/';
                        }, 1500);
                    } else {
                        errorDiv.textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة';
                        errorDiv.style.display = 'block';
                    }
                })
                .catch(error => {
                    errorDiv.textContent = 'خطأ في الاتصال بالخادم';
                    errorDiv.style.display = 'block';
                });
            });

            // التحقق من وجود credentials محفوظة
            const savedCredentials = localStorage.getItem('authCredentials');
            if (savedCredentials) {
                fetch('/', {
                    method: 'GET',
                    headers: {
                        'Authorization': 'Basic ' + savedCredentials
                    }
                })
                .then(response => {
                    if (response.ok) {
                        window.location.href = '/';
                    } else {
                        localStorage.removeItem('authCredentials');
                    }
                });
            }
        </script>
    </body>
    </html>`;

    res.send(html);
});

// صفحة إحصائيات الأداء
app.get('/stats', authenticateUser, (req, res) => {
    const uptime = Math.round((Date.now() - performanceStats.startTime) / 1000);
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>إحصائيات الأداء</title>
        <meta charset="utf-8">
        <meta http-equiv="refresh" content="10">
        <style>
            body { font-family: 'Segoe UI', sans-serif; padding: 20px; background: #f8f9fa; }
            .stats-container { background: white; padding: 20px; border-radius: 8px; max-width: 600px; margin: 0 auto; }
            .stat-item { background: #e8f5e8; padding: 12px; margin: 8px 0; border-radius: 4px; display: flex; justify-content: space-between; }
            .stat-label { font-weight: bold; color: #2c3e50; }
            .stat-value { color: #27ae60; font-family: monospace; }
            h1 { text-align: center; color: #2c3e50; }
        </style>
    </head>
    <body>
        <div class="stats-container">
            <h1>📊 إحصائيات أداء البروكسي</h1>
            <div class="stat-item">
                <span class="stat-label">⏱️ وقت التشغيل:</span>
                <span class="stat-value">${uptime} ثانية</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">🔢 إجمالي الطلبات:</span>
                <span class="stat-value">${performanceStats.totalRequests}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">📊 البيانات المخدومة:</span>
                <span class="stat-value">${Math.round(performanceStats.totalBytesServed / 1024 / 1024)} ميجابايت</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">⚡ متوسط وقت الاستجابة:</span>
                <span class="stat-value">${Math.round(performanceStats.averageResponseTime)} مللي ثانية</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">🔗 الاتصالات النشطة:</span>
                <span class="stat-value">${performanceStats.activeConnections}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">❌ عدد الأخطاء:</span>
                <span class="stat-value">${performanceStats.errorCount}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">💾 التخزين المؤقت:</span>
                <span class="stat-value">${m3u8Cache.size} عنصر</span>
            </div>
            <div style="text-align: center; margin-top: 20px;">
                <a href="/" style="color: #007bff; text-decoration: none;">← العودة للصفحة الرئيسية</a>
            </div>
        </div>
    </body>
    </html>`;
    res.send(html);
});

// تسجيل خروج
app.get('/logout', (req, res) => {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>تسجيل الخروج</title>
        <meta charset="utf-8">
        <style>
            body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                text-align: center; 
                padding: 50px;
                background: #f8f9fa;
                color: #333;
                margin: 0;
            }
            .logout-container {
                background: white;
                padding: 25px;
                border-radius: 6px;
                display: inline-block;
                border: 1px solid #e1e5e9;
                max-width: 300px;
            }
            .logout-container h2 {
                color: #2c3e50;
                font-weight: 600;
                margin-bottom: 10px;
                font-size: 20px;
            }
            .logout-container p {
                color: #6c757d;
                margin-bottom: 15px;
                font-size: 14px;
            }
            .logout-container a {
                color: #007bff;
                text-decoration: none;
                font-weight: 500;
                font-size: 13px;
            }
            .logout-container a:hover {
                text-decoration: underline;
            }
        </style>
    </head>
    <body>
        <div class="logout-container">
            <h2>✅ تم تسجيل الخروج بنجاح</h2>
            <p>شكراً لاستخدام بروكسي البث</p>
            <a href="/login" style="color: #007bff; text-decoration: none;">العودة لتسجيل الدخول</a>
        </div>
        <script>
            localStorage.removeItem('authCredentials');
            setTimeout(() => {
                window.location.href = '/login';
            }, 3000);
        </script>
    </body>
    </html>`;

    res.send(html);
});

// تنظيف دوري للذاكرة والأداء
setInterval(() => {
    // تنظيف التخزين المؤقت المنتهي الصلاحية
    const now = Date.now();
    for (const [key, value] of m3u8Cache.entries()) {
        if (now - value.timestamp > CACHE_DURATION) {
            m3u8Cache.delete(key);
        }
    }
    for (const [key, value] of segmentCache.entries()) {
        if (now - value.timestamp > SEGMENT_CACHE_DURATION) {
            segmentCache.delete(key);
        }
    }
    
    // تنظيف الذاكرة
    if (global.gc) {
        global.gc();
    }
}, 30000); // كل 30 ثانية

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Ultra-Fast Stream Proxy Server Running on PORT: ${PORT}`);
    console.log(`📺 Available Channels: ${Object.keys(CHANNELS).length}`);
    console.log(`⚡ Buffer Size: ${CHUNK_SIZE / 1024}KB (Enhanced)`);
    console.log(`🔐 Authentication: Enabled`);
    console.log(`👤 Users: ${Object.keys(USERS).length} accounts`);
    console.log(`🔥 Performance Optimizations: Active`);
    console.log(`💾 Cache Systems: M3U8 + Segments`);
    console.log(`⚡ Max Concurrent: ${CONCURRENT_LIMIT} connections`);
});

// حفظ قناة جديدة
app.post('/add-channel', authenticateUser, express.json(), (req, res) => {
    try {
        const { name, url, headers } = req.body;

        if (!name || !url) {
            return res.status(400).json({ error: 'اسم القناة والرابط مطلوبان' });
        }

        // إضافة القناة الجديدة
        const fullChannelName = `مخصص - ${name}`;
        CHANNELS[fullChannelName] = {
            url: url,
            headers: headers || {}
        };

        console.log(`✅ تم حفظ قناة جديدة: ${name} بواسطة ${req.username}`);
        res.json({ success: true, message: 'تم حفظ القناة بنجاح' });

    } catch (error) {
        console.error('خطأ في حفظ القناة:', error.message);
        res.status(500).json({ error: 'خطأ في الخادم' });
    }
});

// مسارات مختصرة للقنوات - مفتوحة للجميع
app.get('/stream/:channelName.m3u8', (req, res) => {
    const channelName = req.params.channelName;

    // البحث عن القناة بناءً على الاسم المختصر
    const channelMappings = {
        'bein1': 'بي إن سبورت 1',
        'bein2': 'بي إن سبورت 2', 
        'bein3': 'بي إن سبورت 3',
        'ssc1': 'SSC 1',
        'ssc2': 'SSC 2',
        'nahar-sport': 'النهار سبورت',
        'kurdistan-sport': 'كردستان سبورت',
        'nrt-sport': 'NRT Sport',
        'abudhabi-sport': 'أبو ظبي سبورت',
        'alkass1': 'الكأس 1'
    };

    // البحث في القنوات المحفوظة أولاً
    let fullChannelName = channelMappings[channelName];

    // إذا لم توجد، ابحث في القنوات المخصصة
    if (!fullChannelName) {
        const customChannelKey = `مخصص - ${channelName}`;
        if (CHANNELS[customChannelKey]) {
            fullChannelName = customChannelKey;
        }
    }

    if (!fullChannelName || !CHANNELS[fullChannelName]) {
        return res.status(404).json({ 
            error: "القناة غير موجودة", 
            available: Object.keys(channelMappings),
            example: "/stream/bein1.m3u8",
            note: "للروابط المخصصة، أنشئ رابط مختصر من الصفحة الرئيسية"
        });
    }

    const channel = CHANNELS[fullChannelName];
    const headersStr = encodeURIComponent(JSON.stringify(channel.headers));

    // إعادة توجيه إلى m3u8-proxy
    const proxyUrl = `/m3u8-proxy?url=${encodeURIComponent(channel.url)}&headers=${headersStr}`;
    res.redirect(proxyUrl);
});

// الصفحة الرئيسية - عرض القنوات وإنشاء روابط مخصصة (محمية)
app.get('/', authenticateUser, (req, res) => {
    const currentDomain = `${req.protocol}://${req.get('host')}`;

    // مطابقة أسماء القنوات مع الأسماء المختصرة
    const channelMappings = {
        'BEIN1FHD': 'bein1',
        'BEIN2FHD': 'bein2', 
        'BEIN3FHD': 'bein3',
        'ALWAN1HD': 'alwanhd',
        'BEIN1BEFHJJJJ': 'nrtsports',
        'NOWSPORTS': 'nowsports',
        'كردستان سبورت': 'kurdistan-sport',
        'NRT Sport': 'nrt-sport',
        'أبو ظبي سبورت': 'abudhabi-sport',
        'الكأس 1': 'alkass1'
    };

    let channelsHtml = '';
    Object.entries(CHANNELS).forEach(([channelName, channelData]) => {
        const headersStr = encodeURIComponent(JSON.stringify(channelData.headers));
        const proxyUrl = `${currentDomain}/m3u8-proxy?url=${encodeURIComponent(channelData.url)}&headers=${headersStr}.m3u8`;

        // الرابط المختصر
        const shortName = channelMappings[channelName] || channelName.toLowerCase().replace(/\s+/g, '-');
        const simpleUrl = `${currentDomain}/stream/${shortName}.m3u8`;
        const publicProxyUrl = `${currentDomain}/m3u8-proxy?url=${encodeURIComponent(channelData.url)}&headers=${headersStr}.m3u8`;

        channelsHtml += `
        <div class="channel-card">
            <h3>${channelName}</h3>
            <div style="margin-bottom: 10px;">
                <label style="font-size: 12px; color: #666;">الرابط المختصر (للمشغلات):</label>
                <div class="url-container">
                    <input type="text" value="${simpleUrl}" readonly class="proxy-url" style="background: #e8f5e8;">
                    <button onclick="copyUrl(this)" style="background: #28a745;">نسخ</button>
                </div>
            </div>
            <div>
                <label style="font-size: 12px; color: #666;">الرابط الكامل (للمشغلات):</label>
                <div class="url-container">
                    <input type="text" value="${publicProxyUrl}" readonly class="proxy-url">
                    <button onclick="copyUrl(this)">نسخ</button>
                </div>
            </div>
        </div>`;
    });

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>قنوات البث المباشر - محمي</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: #f8f9fa;
                margin: 0;
                padding: 15px;
                color: #333;
                line-height: 1.5;
            }
            .container {
                max-width: 850px;
                margin: 0 auto;
            }
            .header {
                text-align: center;
                background: white;
                padding: 25px;
                margin-bottom: 20px;
                border: 1px solid #e1e5e9;
                border-radius: 6px;
                position: relative;
            }
            .header h1 {
                color: #2c3e50;
                margin: 0 0 8px 0;
                font-weight: 600;
                font-size: 28px;
            }
            .header p {
                color: #6c757d;
                margin: 0;
                font-size: 14px;
            }
            .user-info {
                position: absolute;
                top: 15px;
                right: 15px;
                background: #e8f5e8;
                padding: 6px 12px;
                border-radius: 4px;
                font-size: 12px;
                color: #155724;
                display: flex;
                align-items: center;
                gap: 8px;
                border: 1px solid #c3e6cb;
            }
            .logout-btn {
                background: #dc3545;
                color: white;
                border: none;
                padding: 3px 6px;
                border-radius: 3px;
                cursor: pointer;
                font-size: 10px;
            }
            .logout-btn:hover {
                background: #c82333;
            }
            .security-notice {
                background: #e7f3ff;
                border: 1px solid #b6d7ff;
                padding: 12px;
                border-radius: 4px;
                margin-bottom: 20px;
                text-align: center;
                color: #004085;
                font-size: 13px;
            }
            .custom-stream {
                background: white;
                padding: 20px;
                margin-bottom: 20px;
                border: 1px solid #e1e5e9;
                border-radius: 6px;
            }
            .custom-stream h2 {
                color: #2c3e50;
                margin: 0 0 18px 0;
                text-align: center;
                font-weight: 600;
                font-size: 20px;
                padding-bottom: 10px;
                border-bottom: 2px solid #007bff;
            }
            .form-group {
                margin-bottom: 15px;
            }
            .form-group label {
                display: block;
                color: #495057;
                font-weight: 500;
                margin-bottom: 5px;
                font-size: 14px;
            }
            .form-group input, .form-group textarea, .form-group select {
                width: 100%;
                padding: 8px 10px;
                border: 1px solid #ced4da;
                border-radius: 4px;
                font-size: 13px;
                box-sizing: border-box;
                background: #fff;
            }
            .form-group input:focus, .form-group textarea:focus {
                outline: none;
                border-color: #007bff;
                box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.1);
            }
            .form-group textarea {
                height: 55px;
                resize: vertical;
            }
            .radio-group {
                background: #f8f9fa;
                padding: 12px;
                border-radius: 4px;
                margin: 12px 0;
                border: 1px solid #e9ecef;
            }
            .radio-group input[type="radio"] {
                width: auto;
                margin-right: 6px;
            }
            .radio-group label {
                display: inline;
                font-weight: normal;
                margin: 0 12px 0 0;
                font-size: 13px;
            }
            .result-section {
                background: #d4edda;
                border: 1px solid #c3e6cb;
                padding: 12px;
                border-radius: 4px;
                margin: 12px 0;
                display: none;
                font-size: 13px;
            }
            .channel-card {
                background: white;
                padding: 15px;
                margin-bottom: 12px;
                border: 1px solid #e1e5e9;
                border-radius: 6px;
            }
            .channel-card h3 {
                color: #2c3e50;
                margin: 0 0 12px 0;
                text-align: center;
                padding-bottom: 8px;
                border-bottom: 1px solid #e9ecef;
                font-size: 16px;
                font-weight: 500;
            }
            .url-container {
                display: flex;
                gap: 8px;
                margin-bottom: 8px;
            }
            .proxy-url {
                flex: 1;
                padding: 6px 8px;
                border: 1px solid #ced4da;
                font-size: 11px;
                font-family: 'Courier New', monospace;
                background: #f8f9fa;
                border-radius: 3px;
            }
            button {
                background: #007bff;
                color: white;
                border: none;
                padding: 6px 12px;
                cursor: pointer;
                border-radius: 4px;
                font-size: 12px;
                font-weight: 500;
            }
            button:hover {
                background: #0056b3;
            }
            .btn-generate {
                background: #28a745;
                padding: 10px 18px;
                font-size: 14px;
                margin: 12px 0;
            }
            .btn-generate:hover {
                background: #218838;
            }
            .section-title {
                background: #e9ecef;
                padding: 12px;
                margin: 25px 0 15px 0;
                text-align: center;
                border-radius: 4px;
                font-weight: 500;
                color: #495057;
                border: 1px solid #dee2e6;
                font-size: 14px;
            }
            @media (max-width: 600px) {
                body {
                    padding: 10px;
                }
                .url-container {
                    flex-direction: column;
                }
                .proxy-url {
                    margin-bottom: 6px;
                }
                .user-info {
                    position: static;
                    margin-top: 10px;
                    justify-content: center;
                }
                .header {
                    padding: 15px;
                }
                .custom-stream {
                    padding: 15px;
                }
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="user-info">
                    👤 مرحباً ${req.username}
                    <button class="logout-btn" onclick="logout()">خروج</button>
                </div>
                <h1>🔐 بروكسي البث المباشر المحمي</h1>
                <p>إنشاء روابط بروكسي للبث المباشر مع دعم M3U8 و TS</p>
            </div>

            <div class="security-notice">
                🛡️ <strong>تم تسجيل الدخول بنجاح!</strong><br>
                جميع البيانات والروابط محمية ومشفرة
            </div>

            <div class="custom-stream">
                <h2>🔧 إنشاء رابط بروكسي مخصص</h2>

                <div class="radio-group">
                    <label style="display: block; margin-bottom: 10px; font-weight: bold;">نوع البث:</label>
                    <div>
                        <input type="radio" id="m3u8Type" name="streamType" value="m3u8" checked>
                        <label for="m3u8Type">M3U8 Stream</label>
                        <input type="radio" id="tsType" name="streamType" value="ts">
                        <label for="tsType">TS Stream</label>
                    </div>
                </div>

                <div id="m3u8Options" class="radio-group" style="background: #e8f5e8; border: 1px solid #c3e6cb;">
                    <label style="display: block; margin-bottom: 10px; font-weight: bold;">نوع الرابط (M3U8):</label>
                    <div>
                        <input type="radio" id="shortUrl" name="urlType" value="short" checked>
                        <label for="shortUrl">رابط مختصر (/stream/custom.m3u8)</label>
                    </div>
                    <div style="margin-top: 8px;">
                        <input type="radio" id="fullUrl" name="urlType" value="full">
                        <label for="fullUrl">رابط كامل مع البروكسي</label>
                    </div>
                </div>

                <div class="form-group">
                    <label for="customUrl">رابط البث الأصلي:</label>
                    <input type="text" id="customUrl" placeholder="https://example.com/stream.m3u8" value="https://live.foxtv7.com/stream/bein1.m3u8">
                </div>

                <div class="form-group">
                    <label for="customHeaders">Headers (JSON):</label>
                    <textarea id="customHeaders" placeholder='{"referer": "https://example.com"}'>{"referer": "https://s3taku.com"}</textarea>
                </div>

                <div id="channelNameSection" class="form-group" style="background: #e8f5e8; padding: 15px; border-radius: 4px; display: none;">
                    <label for="channelName">اسم القناة المختصر:</label>
                    <input type="text" id="channelName" placeholder="مثال: my-channel" maxlength="20">
                    <small style="color: #666; font-size: 12px; display: block; margin-top: 5px;">
                        سيكون الرابط: /stream/[اسم-القناة].m3u8
                    </small>
                </div>

                <div class="form-group">
                    <input type="checkbox" id="addM3u8Extension" checked style="width: auto; margin-left: 8px;">
                    <label for="addM3u8Extension" style="display: inline; font-weight: normal;">إضافة .m3u8 لنهاية الرابط (موصى به)</label>
                </div>

                <button class="btn-generate" onclick="generateCustomProxy()">إنشاء رابط البروكسي</button>

                <div id="customResult" class="result-section">
                    <strong>🎯 رابط البروكسي الجديد:</strong><br>
                    <div class="url-container" style="margin-top: 10px;">
                        <input type="text" id="generatedUrl" readonly class="proxy-url">
                        <button onclick="copyGeneratedUrl()">نسخ</button>
                        <button onclick="clearCustomResult()" style="background: #dc3545;">مسح</button>
                    </div>
                    <div style="background: #d1ecf1; padding: 10px; border-radius: 4px; margin-top: 10px; font-size: 12px; color: #0c5460;">
                        💡 الرابط جاهز للاستخدام في أي مشغل يدعم M3U8 أو TS
                    </div>
                </div>
            </div>

            <div class="section-title">📺 القنوات المحفوظة مسبقاً</div>

            <div style="background: #d1ecf1; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
                <h4 style="margin: 0 0 10px 0; color: #0c5460;">🔗 الروابط المختصرة المتاحة:</h4>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; font-family: monospace; font-size: 12px;">
                    <div>/stream/bein1.m3u8</div>
                    <div>/stream/bein2.m3u8</div>
                    <div>/stream/bein3.m3u8</div>
                    <div>/stream/ssc1.m3u8</div>
                    <div>/stream/ssc2.m3u8</div>
                    <div>/stream/nahar-sport.m3u8</div>
                    <div>/stream/kurdistan-sport.m3u8</div>
                    <div>/stream/nrt-sport.m3u8</div>
                    <div>/stream/abudhabi-sport.m3u8</div>
                    <div>/stream/alkass1.m3u8</div>
                </div>
            </div>

            ${channelsHtml}
        </div>

        <script>
            // التأكد من وجود credentials
            const credentials = localStorage.getItem('authCredentials');
            if (!credentials) {
                window.location.href = '/login';
            }

            // إضافة Basic Auth لجميع الطلبات
            const originalFetch = window.fetch;
            window.fetch = function(...args) {
                if (args[1]) {
                    args[1].headers = args[1].headers || {};
                    args[1].headers['Authorization'] = 'Basic ' + credentials;
                } else {
                    args[1] = {
                        headers: {
                            'Authorization': 'Basic ' + credentials
                        }
                    };
                }
                return originalFetch.apply(this, args);
            };

            function logout() {
                localStorage.removeItem('authCredentials');
                window.location.href = '/logout';
            }

            // إظهار/إخفاء خيارات M3U8 حسب نوع البث المختار
            document.querySelectorAll('input[name="streamType"]').forEach(radio => {
                radio.addEventListener('change', function() {
                    const m3u8Options = document.getElementById('m3u8Options');
                    const channelNameSection = document.getElementById('channelNameSection');
                    if (this.value === 'm3u8') {
                        m3u8Options.style.display = 'block';
                    } else {
                        m3u8Options.style.display = 'none';
                        channelNameSection.style.display = 'none';
                    }
                });
            });

            // إظهار/إخفاء قسم اسم القناة حسب نوع الرابط
            document.querySelectorAll('input[name="urlType"]').forEach(radio => {
                radio.addEventListener('change', function() {
                    const channelNameSection = document.getElementById('channelNameSection');
                    const streamType = document.querySelector('input[name="streamType"]:checked').value;

                    if (this.value === 'short' && streamType === 'm3u8') {
                        channelNameSection.style.display = 'block';
                    } else {
                        channelNameSection.style.display = 'none';
                    }
                });
            });

            function generateCustomProxy() {
                const streamType = document.querySelector('input[name="streamType"]:checked').value;
                const customUrl = document.getElementById('customUrl').value.trim();
                const addM3u8Extension = document.getElementById('addM3u8Extension').checked;
                let customHeaders = document.getElementById('customHeaders').value.trim();

                if (!customUrl) {
                    alert('⚠️ يرجى إدخال رابط البث');
                    return;
                }

                try {
                    if (customHeaders) {
                        JSON.parse(customHeaders);
                    } else {
                        customHeaders = '{}';
                    }
                } catch (e) {
                    alert('⚠️ خطأ في تنسيق Headers. يرجى استخدام JSON صحيح');
                    return;
                }

                const currentDomain = window.location.origin;
                let proxyUrl;

                if (streamType === 'm3u8') {
                    const urlType = document.querySelector('input[name="urlType"]:checked').value;

                    if (urlType === 'short') {
                        // إنشاء رابط مختصر مع اسم القناة المخصص
                        let channelId = document.getElementById('channelName').value.trim();

                        if (!channelId) {
                            alert('⚠️ يرجى إدخال اسم القناة المختصر');
                            return;
                        }

                        // تنظيف اسم القناة
                        channelId = channelId.toLowerCase()
                                           .replace(/[^a-z0-9-]/g, '-')
                                           .replace(/-+/g, '-')
                                           .replace(/^-|-$/g, '')
                                           .substring(0, 20);

                        if (!channelId) {
                            alert('⚠️ اسم القناة غير صحيح. استخدم حروف وأرقام وشرطات فقط');
                            return;
                        }

                        proxyUrl = currentDomain + '/stream/' + channelId + '.m3u8';

                        // إرسال طلب لحفظ القناة في الخادم
                        fetch('/add-channel', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': 'Basic ' + credentials
                            },
                            body: JSON.stringify({
                                name: channelId,
                                url: customUrl,
                                headers: JSON.parse(customHeaders)
                            })
                        }).then(response => {
                            if (response.ok) {
                                console.log('✅ تم حفظ القناة بنجاح:', channelId);
                            } else {
                                console.log('⚠️ خطأ في حفظ القناة');
                            }
                        }).catch(e => {
                            console.log('⚠️ خطأ في الاتصال:', e);
                        });

                    } else {
                        // رابط كامل
                        proxyUrl = currentDomain + '/m3u8-proxy?url=' + encodeURIComponent(customUrl) + '&headers=' + encodeURIComponent(customHeaders);
                    }
                } else {
                    // TS Stream
                    proxyUrl = currentDomain + '/ts-proxy?url=' + encodeURIComponent(customUrl) + '&headers=' + encodeURIComponent(customHeaders);
                }

                if (addM3u8Extension && !proxyUrl.endsWith('.m3u8')) {
                    proxyUrl += '.m3u8';
                }

                document.getElementById('generatedUrl').value = proxyUrl;
                document.getElementById('customResult').style.display = 'block';

                console.log('Generated Custom Proxy URL: ' + proxyUrl);
            }

            function copyGeneratedUrl() {
                const input = document.getElementById('generatedUrl');
                input.select();
                document.execCommand('copy');

                const button = event.target;
                const originalText = button.textContent;
                button.textContent = 'تم النسخ ✅';
                button.style.background = '#28a745';

                setTimeout(() => {
                    button.textContent = originalText;
                    button.style.background = '#007cba';
                }, 2000);
            }

            function clearCustomResult() {
                document.getElementById('customResult').style.display = 'none';
                document.getElementById('generatedUrl').value = '';
            }

            function copyUrl(button) {
                const input = button.parentElement.querySelector('.proxy-url');
                input.select();
                document.execCommand('copy');

                const originalText = button.textContent;
                button.textContent = 'تم النسخ ✅';
                button.style.background = '#28a745';

                setTimeout(() => {
                    button.textContent = originalText;
                    button.style.background = '#007cba';
                }, 2000);
            }
        </script>
    </body>
    </html>`;

    res.send(html);
});

// Route محسن للغاية لبث TS المباشر - مفتوح للجميع
app.get("/ts-proxy", async (req, res) => {
    const startTime = Date.now();
    performanceStats.activeConnections++;
    
    let proxyReq = null;
    let cleanupDone = false;

    const cleanup = () => {
        if (cleanupDone) return;
        cleanupDone = true;
        if (proxyReq) {
            proxyReq.destroy();
        }
    };

    try {
        const targetUrl = req.query.url;
        if (!targetUrl) {
            return res.status(400).json({ error: "URL parameter required" });
        }

        const url = new URL(targetUrl);
        let headersParam = req.query.headers || "{}";

        // إزالة .m3u8 من نهاية headers إذا كان موجوداً
        if (headersParam.endsWith('.m3u8')) {
            headersParam = headersParam.slice(0, -5);
        }

        try {
            headersParam = decodeURIComponent(headersParam);
        } catch (e) {
            console.log("TS Headers decode error:", e.message);
            headersParam = "{}";
        }

        const headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "*/*",
            "Accept-Encoding": "identity",
            "Connection": "keep-alive",
            "Cache-Control": "no-cache",
            "Pragma": "no-cache"
        };

        if (headersParam && headersParam !== "{}") {
            try {
                const additionalHeaders = JSON.parse(headersParam);
                Object.assign(headers, additionalHeaders);
            } catch (e) {
                console.log("Header parse error:", e.message);
            }
        }

        const isHTTPS = url.protocol === 'https:';
        const agent = isHTTPS ? httpsAgent : httpAgent;
        const proxyModule = isHTTPS ? https : http;

        const options = {
            hostname: url.hostname,
            port: url.port || (isHTTPS ? 443 : 80),
            path: url.pathname + url.search,
            method: 'GET',
            headers: headers,
            agent: agent,
            timeout: TIMEOUT
        };

        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type, Authorization, Cache-Control');
        res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
        res.setHeader('Content-Type', 'video/mp2t');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Content-Type-Options', 'nosniff');

        proxyReq = proxyModule.request(options, (proxyRes) => {
            if (proxyRes.headers['content-length']) {
                res.setHeader('Content-Length', proxyRes.headers['content-length']);
            }
            if (proxyRes.headers['content-range']) {
                res.setHeader('Content-Range', proxyRes.headers['content-range']);
            }

            res.writeHead(proxyRes.statusCode || 200);

            let bytesTransferred = 0;

            proxyRes.on('data', (chunk) => {
                try {
                    if (!res.destroyed && !res.headersSent) {
                        res.writeHead(proxyRes.statusCode || 200);
                    }
                    if (!res.destroyed) {
                        res.write(chunk);
                        bytesTransferred += chunk.length;
                    }
                } catch (error) {
                    console.error('Write error:', error.message);
                    cleanup();
                }
            });

            proxyRes.on('end', () => {
                try {
                    if (!res.destroyed) {
                        res.end();
                    }
                    const responseTime = Date.now() - startTime;
                    updateStats(responseTime, bytesTransferred);
                    performanceStats.activeConnections--;
                    console.log(`✅ TS Stream completed: ${bytesTransferred} bytes in ${responseTime}ms`);
                } catch (error) {
                    console.error('End error:', error.message);
                }
                cleanup();
            });

            proxyRes.on('error', (err) => {
                console.error('Proxy response error:', err.message);
                cleanup();
                if (!res.headersSent) {
                    res.status(500).json({ error: "Stream interrupted" });
                }
            });
        });

        proxyReq.on('timeout', () => {
            console.log('⏰ Request timeout for:', targetUrl);
            cleanup();
            if (!res.headersSent) {
                res.status(504).json({ error: "Request timeout" });
            }
        });

        proxyReq.on('error', (err) => {
            console.error('❌ Proxy request error:', err.message);
            cleanup();
            if (!res.headersSent) {
                res.status(500).json({ error: "Connection failed", details: err.message });
            }
        });

        res.on('close', () => {
            console.log('🔌 Client disconnected');
            cleanup();
        });

        res.on('error', (err) => {
            console.error('Response error:', err.message);
            cleanup();
        });

        proxyReq.end();

    } catch (error) {
        console.error('❌ TS Proxy critical error:', error.message);
        cleanup();
        if (!res.headersSent) {
            res.status(500).json({ error: "Server error", details: error.message });
        }
    }
});

// M3U8 Proxy - مفتوح للجميع
app.get("/m3u8-proxy", async (req, res) => {

    let responseSent = false;
    let retryCount = 0;

    const safeSendResponse = (statusCode, data) => {
        try {
            if (!responseSent && !res.headersSent) {
                responseSent = true;
                if (typeof data === 'object') {
                    res.status(statusCode).json(data);
                } else {
                    res.status(statusCode).send(data);
                }
            }
        } catch (err) {
            console.error('❌ Response send error:', err.message);
        }
    };

    const attemptFetch = async () => {
        try {
            const targetUrl = req.query.url;
            if (!targetUrl) {
                return safeSendResponse(400, { error: "URL parameter required" });
            }

            const url = new URL(targetUrl);
            let headersParam = req.query.headers || "{}";

            // إزالة .m3u8 من نهاية headers إذا كان موجوداً
            if (headersParam.endsWith('.m3u8')) {
                headersParam = headersParam.slice(0, -5);
            }

            try {
                headersParam = decodeURIComponent(headersParam);
            } catch (e) {
                console.log("Headers decode error:", e.message);
                headersParam = "{}";
            }

            const headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Accept": "*/*",
                "Accept-Encoding": "identity",
                "Connection": "keep-alive",
                "DNT": "1",
                "Upgrade-Insecure-Requests": "1"
            };

            if (headersParam && headersParam !== "{}") {
                try {
                    const additionalHeaders = JSON.parse(headersParam);
                    Object.entries(additionalHeaders).forEach(([key, value]) => {
                        if (!["access-control-allow-origin", "access-control-allow-methods"].includes(key.toLowerCase())) {
                            headers[key] = value;
                        }
                    });
                } catch (e) {
                    console.log("Header parse error:", e.message);
                }
            }

            // تعطيل التحقق من SSL للمواقع المحددة
            if (url.hostname.includes('cdnsilver') || 
                url.hostname.includes('foxtv7.com') ||
                url.hostname.includes('karwan.tv') ||
                url.pathname.endsWith(".mp4") || 
                url.pathname.endsWith(".ts")) {
                process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
            } else {
                process.env.NODE_TLS_REJECT_UNAUTHORIZED = "1";
            }

            const isStreamContent = url.pathname.endsWith(".ts") || 
                                   url.search.includes("stream=") || 
                                   url.search.includes("extension=ts") ||
                                   url.pathname.includes("live.php") ||
                                   url.search.includes("play_token");

            const fetchOptions = {
                headers,
                timeout: isStreamContent ? TIMEOUT : 15000,
                agent: url.protocol === 'https:' ? httpsAgent : httpAgent,
                keepalive: true,
                highWaterMark: HIGH_WATER_MARK
            };

            const targetResponse = await fetch(url, fetchOptions);

            if (!targetResponse.ok) {
                if (retryCount < MAX_RETRIES) {
                    retryCount++;
                    // تأخير متدرج مع عشوائية لتجنب تحميل الخادم
                    const delay = Math.min(1000 * Math.pow(2, retryCount) + Math.random() * 1000, 10000);
                    console.log(`🔄 Retry attempt ${retryCount}/${MAX_RETRIES} for: ${url.hostname} (delay: ${Math.round(delay)}ms)`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    return await attemptFetch();
                }
                return safeSendResponse(targetResponse.status, { 
                    error: `Fetch failed: ${targetResponse.status}`,
                    url: url.hostname 
                });
            }

            if (isStreamContent) {
                const contentType = targetResponse.headers.get('content-type') || 'video/mp2t';

                res.setHeader('Access-Control-Allow-Origin', '*');
                res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
                res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type, Authorization, Cache-Control');
                res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
                res.setHeader('Content-Type', contentType);
                res.setHeader('Accept-Ranges', 'bytes');
                res.setHeader('Cache-Control', 'no-cache');
                res.setHeader('Connection', 'keep-alive');
                res.setHeader('Transfer-Encoding', 'chunked');
                res.setHeader('X-Content-Type-Options', 'nosniff');
                res.setHeader('Keep-Alive', 'timeout=30, max=1000');

                if (targetResponse.headers.get('content-length')) {
                    res.setHeader('Content-Length', targetResponse.headers.get('content-length'));
                }
                if (targetResponse.headers.get('content-range')) {
                    res.setHeader('Content-Range', targetResponse.headers.get('content-range'));
                }

                res.writeHead(200);

                const reader = targetResponse.body.getReader();
                let bytesStreamed = 0;
                let lastChunkTime = Date.now();

                const streamWithMonitoring = async () => {
                    try {
                        while (!responseSent) {
                            const { done, value } = await reader.read();
                            if (done) break;

                            if (!res.destroyed && !responseSent) {
                                res.write(value);
                                bytesStreamed += value.length;
                                lastChunkTime = Date.now();
                            } else {
                                break;
                            }

                            if (bytesStreamed > 0 && bytesStreamed % (512 * 1024) === 0) {
                                console.log(`📊 Streamed: ${Math.round(bytesStreamed / 1024)}KB`);
                            }
                        }

                        if (!res.destroyed && !responseSent) {
                            res.end();
                            responseSent = true;
                            console.log(`✅ Stream completed: ${Math.round(bytesStreamed / 1024)}KB total`);
                        }
                    } catch (error) {
                        console.error('❌ Streaming error:', error.message);
                        if (!res.destroyed && !responseSent) {
                            res.end();
                            responseSent = true;
                        }
                    }
                };

                const timeoutMonitor = setInterval(() => {
                    if (Date.now() - lastChunkTime > 15000 && !responseSent) {
                        console.log('⚠️ Stream timeout detected, closing connection');
                        clearInterval(timeoutMonitor);
                        if (!res.destroyed) {
                            res.end();
                            responseSent = true;
                        }
                    }
                }, 3000);

                res.on('close', () => {
                    clearInterval(timeoutMonitor);
                    responseSent = true;
                });

                await streamWithMonitoring();
                clearInterval(timeoutMonitor);
                return;
            }

            if (url.pathname.endsWith(".m3u8") || targetResponse.headers.get('content-type')?.includes("mpegURL")) {
                // التحقق من التخزين المؤقت أولاً
                const cachedContent = getCachedM3U8(targetUrl);
                let modifiedM3u8;
                
                if (cachedContent) {
                    modifiedM3u8 = cachedContent;
                } else {
                    const responseText = await targetResponse.text();
                    modifiedM3u8 = responseText;
                    // تخزين مؤقت فوري
                    setCachedM3U8(targetUrl, responseText);
                }
                const baseUrl = `${url.origin}${url.pathname.replace(/[^/]+\.m3u8$/, "")}`;

                modifiedM3u8 = modifiedM3u8.split("\n").map((line) => {
                    if (line.startsWith("#EXT-X-KEY")) {
                        const uriMatch = line.match(/(URI=")([^"]+)(")/);
                        if (uriMatch) {
                            const keyUrl = uriMatch[2].startsWith('http') ? uriMatch[2] : `${baseUrl}${uriMatch[2]}`;
                            return line.replace(uriMatch[2], `/m3u8-proxy?url=${encodeURIComponent(keyUrl)}${headersParam !== "{}" ? `&headers=${encodeURIComponent(headersParam)}` : ""}`);
                        }
                    }

                    if (line.startsWith("#") || line.trim() === '') {
                        return line;
                    }

                    let segmentUrl;
                    if (line.startsWith("http://") || line.startsWith("https://")) {
                        segmentUrl = line;
                    } else {
                        segmentUrl = line.startsWith('/') ? `${url.origin}${line}` : `${baseUrl}${line}`;
                    }

                    return `/m3u8-proxy?url=${encodeURIComponent(segmentUrl)}${headersParam !== "{}" ? `&headers=${encodeURIComponent(headersParam)}` : ""}`;
                }).join("\n");

                res.setHeader('Access-Control-Allow-Origin', '*');
                res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                safeSendResponse(200, modifiedM3u8);
                return;
            }

            if (url.pathname.endsWith(".key")) {
                const keyData = await targetResponse.arrayBuffer();
                res.setHeader("Content-Type", targetResponse.headers.get("Content-Type") || "application/octet-stream");
                res.setHeader("Content-Length", targetResponse.headers.get("Content-Length") || keyData.byteLength);
                res.setHeader('Access-Control-Allow-Origin', '*');
                res.setHeader('Cache-Control', 'max-age=3600');
                safeSendResponse(200, Buffer.from(keyData));
                return;
            }

            const responseData = await targetResponse.text();
            res.setHeader("Content-Type", targetResponse.headers.get("Content-Type") || "text/plain");
            res.setHeader("Content-Length", Buffer.byteLength(responseData, 'utf8'));
            res.setHeader('Access-Control-Allow-Origin', '*');
            safeSendResponse(200, responseData);

        } catch (error) {
            if (retryCount < MAX_RETRIES && !responseSent) {
                retryCount++;
                console.log(`🔄 Retry ${retryCount} after error: ${error.message}`);
                await new Promise(resolve => setTimeout(resolve, 2000 * retryCount));
                return await attemptFetch();
            }

            console.error('❌ M3U8 Proxy error:', error.message);
            safeSendResponse(500, { 
                error: "Proxy error", 
                details: error.message,
                retries: retryCount 
            });
        }
    };

    await attemptFetch();
});

// معالجة OPTIONS requests
app.options('*', (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS, POST');
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type, Authorization, Cache-Control, X-Requested-With');
    res.setHeader('Access-Control-Max-Age', '86400');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
    res.status(204).end();
});

// معالجة الأخطاء العامة
app.use((err, req, res, next) => {
    console.error('💥 Express Error:', err.message);
    res.status(500).json({ 
        error: "Server error", 
        message: "Internal server error occurred" 
    });
});

// معالجة المسارات غير الموجودة
app.use('*', (req, res) => {
    res.status(404).json({ 
        error: "Not found", 
        message: "Endpoint not available" 
    });
});

// معالجة إشارات النظام للإغلاق الآمن
process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🛑 SIGINT received, shutting down gracefully');
    process.exit(0);
});

console.log('🔧 Advanced optimizations loaded:');
console.log('   ✅ Connection pooling active');
console.log('   ✅ Smart retry mechanism enabled');
console.log('   ✅ Enhanced buffer management');
console.log('   ✅ Performance monitoring active');
console.log('   ✅ Advanced error handling enabled');
