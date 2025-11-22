document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    analyzeHardware();
});

// --- Theme Management ---
function initTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const html = document.documentElement;
    
    // Check system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme) {
        html.setAttribute('data-theme', savedTheme);
    } else {
        html.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    }

    toggleBtn.addEventListener('click', () => {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });
}

// --- Hardware Analysis ---
async function analyzeHardware() {
    const specs = {
        cpuCores: navigator.hardwareConcurrency || 'Unknown',
        memory: navigator.deviceMemory ? `${navigator.deviceMemory} GB` : 'Unknown',
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        screen: `${window.screen.width}x${window.screen.height} @ ${window.devicePixelRatio}x`,
        gpu: getGPUInfo(),
        connection: navigator.connection ? navigator.connection.effectiveType : 'Unknown',
        isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    };

    // Update UI with raw data
    document.getElementById('cpu-info').textContent = `${specs.cpuCores} Logical Cores`;
    document.getElementById('ram-info').textContent = specs.memory !== 'Unknown' ? `~${specs.memory}` : 'Unknown';
    document.getElementById('gpu-info').textContent = specs.gpu;
    document.getElementById('os-info').textContent = parseOS(specs.userAgent);
    document.getElementById('screen-info').textContent = specs.screen;
    document.getElementById('network-info').textContent = specs.connection.toUpperCase();
    
    const deviceType = specs.isMobile ? 'Mobile Device' : 'Desktop/Laptop';
    document.getElementById('device-type').textContent = deviceType;

    // Calculate Score
    const score = calculateScore(specs);
    animateScore(score);
    updateFeedback(score);
}

function getGPUInfo() {
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) return 'WebGL Unavailable';
        
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (!debugInfo) return 'Generic WebGL';
        
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        
        // Clean up string
        return renderer.replace(/ANGLE \(/, '').replace(/\)/, '');
    } catch (e) {
        return 'Unknown GPU';
    }
}

function parseOS(ua) {
    if (ua.indexOf("Win") !== -1) return "Windows";
    if (ua.indexOf("Mac") !== -1) return "macOS";
    if (ua.indexOf("Linux") !== -1) return "Linux";
    if (ua.indexOf("Android") !== -1) return "Android";
    if (ua.indexOf("like Mac") !== -1) return "iOS";
    return "Unknown OS";
}

// --- Scoring Logic (2025 Standards) ---
function calculateScore(specs) {
    let score = 0;
    let maxScore = 100;
    
    // 1. CPU (30 points)
    // Baseline 2025: 8 cores is standard for high performance
    const cores = typeof specs.cpuCores === 'number' ? specs.cpuCores : 4;
    if (cores >= 12) score += 30;
    else if (cores >= 8) score += 25;
    else if (cores >= 6) score += 20;
    else if (cores >= 4) score += 10;
    else score += 5;

    // 2. RAM (25 points)
    // Baseline 2025: 16GB is standard, 8GB minimum
    const ram = parseFloat(specs.memory) || 4; // Default to 4 if unknown
    if (ram >= 32) score += 25;
    else if (ram >= 16) score += 22;
    else if (ram >= 8) score += 15;
    else if (ram >= 4) score += 5;
    
    // 3. GPU (25 points)
    // Heuristic based on keywords in renderer string
    const gpu = specs.gpu.toLowerCase();
    if (gpu.includes('nvidia') || gpu.includes('radeon') || gpu.includes('apple m')) {
        // Dedicated/High-end Integrated
        if (gpu.includes('rtx') || gpu.includes('rx') || gpu.includes('pro') || gpu.includes('max') || gpu.includes('ultra')) {
             score += 25;
        } else {
             score += 20;
        }
    } else if (gpu.includes('intel') || gpu.includes('uhd') || gpu.includes('iris')) {
        score += 10; // Integrated
    } else {
        score += 15; // Unknown/Generic
    }

    // 4. Screen/DPI (10 points)
    const dpr = window.devicePixelRatio || 1;
    if (dpr >= 2) score += 10; // Retina/High DPI
    else score += 5;

    // 5. Connection (10 points)
    if (specs.connection === '4g' || specs.connection === '5g') score += 10; // 4g usually means fast in API terms (includes wifi)
    else if (specs.connection === '3g') score += 5;
    else score += 2;

    // Adjust for Mobile vs Desktop expectations
    if (specs.isMobile) {
        // Mobile devices usually have lower RAM/Cores but are still "high end" relative to class
        // Boost score slightly to normalize
        score = Math.min(100, Math.round(score * 1.1));
    }

    return Math.min(100, Math.max(0, score));
}

function animateScore(targetScore) {
    const scoreEl = document.getElementById('score-value');
    const circle = document.querySelector('.circular-progress .fg');
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    
    // Animate Circle
    const offset = circumference - (targetScore / 100) * circumference;
    setTimeout(() => {
        circle.style.strokeDashoffset = offset;
        
        // Color based on score
        if (targetScore >= 80) document.documentElement.style.setProperty('--accent-color', '#00ff9d'); // Green
        else if (targetScore >= 50) document.documentElement.style.setProperty('--accent-color', '#ffcc00'); // Yellow
        else document.documentElement.style.setProperty('--accent-color', '#ff4d4d'); // Red
    }, 100);

    // Animate Number
    let current = 0;
    const duration = 1500;
    const stepTime = Math.abs(Math.floor(duration / targetScore));
    
    const timer = setInterval(() => {
        current += 1;
        scoreEl.textContent = current;
        if (current >= targetScore) {
            clearInterval(timer);
        }
    }, stepTime);
}

function updateFeedback(score) {
    const msgEl = document.getElementById('score-message');
    let message = "";
    
    if (score >= 80) {
        message = "Your device is performing exceptionally well! It meets and exceeds modern standards for 2025, capable of handling intensive tasks and future-proof for the next 3-5 years.";
    } else if (score >= 50) {
        message = "Your device has good performance. It can handle most daily applications and media consumption smoothly, though it might struggle with the absolute latest high-end games or heavy professional rendering.";
    } else {
        message = "Your device is showing signs of aging. While it can handle basic tasks, you may experience slowness with modern web applications. Consider upgrading for a smoother experience.";
    }
    
    msgEl.textContent = message;
}
