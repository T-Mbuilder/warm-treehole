/* ============================================
   温暖树洞 - 主应用脚本
   包含：Supabase 消息系统、角色绘制、樱花动画、音乐播放器
   ============================================ */

(function () {
    'use strict';

    // ========================================
    // ★ Supabase 配置 ★
    // 请在 Supabase 创建项目后，将下面两个值替换为你自己的
    // ========================================
    const SUPABASE_URL = 'YOUR_SUPABASE_URL';       // 例如: https://xxxxx.supabase.co
    const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY'; // 例如: eyJhbGciOi...

    let supabase = null;
    let useCloud = false;

    function initSupabase() {
        if (SUPABASE_URL === 'YOUR_SUPABASE_URL' || SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY') {
            console.warn('[树洞] Supabase 未配置，使用本地存储模式');
            return;
        }
        try {
            supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            useCloud = true;
            console.log('[树洞] Supabase 云端模式已启用');
            subscribeRealtime();
        } catch (err) {
            console.error('[树洞] Supabase 初始化失败，降级为本地存储', err);
        }
    }

    // ========================================
    // 1. Canvas 二次元角色绘制
    // ========================================
    function drawCharacter() {
        const canvas = document.getElementById('characterCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);

        const cx = W / 2;
        const baseY = H - 30;

        function ellipse(x, y, rx, ry, color, strokeColor, lineWidth) {
            ctx.beginPath();
            ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
            if (color) { ctx.fillStyle = color; ctx.fill(); }
            if (strokeColor) { ctx.strokeStyle = strokeColor; ctx.lineWidth = lineWidth || 2; ctx.stroke(); }
        }

        function roundRect(x, y, w, h, r, color) {
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, r);
            ctx.fillStyle = color;
            ctx.fill();
        }

        // -- Hair Back --
        ctx.save();
        const hairGrad = ctx.createLinearGradient(cx - 80, baseY - 350, cx + 80, baseY - 50);
        hairGrad.addColorStop(0, '#FFB7C5');
        hairGrad.addColorStop(0.5, '#FF9EB5');
        hairGrad.addColorStop(1, '#FFD1DC');
        ctx.fillStyle = hairGrad;

        ctx.beginPath();
        ctx.moveTo(cx - 65, baseY - 280);
        ctx.quadraticCurveTo(cx - 90, baseY - 200, cx - 80, baseY - 100);
        ctx.quadraticCurveTo(cx - 75, baseY - 50, cx - 55, baseY - 30);
        ctx.lineTo(cx - 40, baseY - 30);
        ctx.quadraticCurveTo(cx - 50, baseY - 100, cx - 45, baseY - 200);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx + 65, baseY - 280);
        ctx.quadraticCurveTo(cx + 90, baseY - 200, cx + 80, baseY - 100);
        ctx.quadraticCurveTo(cx + 75, baseY - 50, cx + 55, baseY - 30);
        ctx.lineTo(cx + 40, baseY - 30);
        ctx.quadraticCurveTo(cx + 50, baseY - 100, cx + 45, baseY - 200);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // -- Legs --
        roundRect(cx - 22, baseY - 80, 16, 55, 8, '#FFE4C4');
        roundRect(cx + 6, baseY - 80, 16, 55, 8, '#FFE4C4');

        // -- Shoes --
        ellipse(cx - 14, baseY - 22, 14, 8, '#FF8FAB');
        ellipse(cx + 14, baseY - 22, 14, 8, '#FF8FAB');
        ctx.fillStyle = '#FFB7C5';
        ctx.beginPath(); ctx.arc(cx - 14, baseY - 26, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 14, baseY - 26, 4, 0, Math.PI * 2); ctx.fill();

        // -- Dress --
        const dressGrad = ctx.createLinearGradient(cx, baseY - 200, cx, baseY - 70);
        dressGrad.addColorStop(0, '#FFFFFF');
        dressGrad.addColorStop(0.3, '#FFF0F5');
        dressGrad.addColorStop(1, '#FFD1DC');
        ctx.fillStyle = dressGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 30, baseY - 190);
        ctx.quadraticCurveTo(cx - 35, baseY - 150, cx - 50, baseY - 80);
        ctx.quadraticCurveTo(cx - 55, baseY - 70, cx - 48, baseY - 65);
        ctx.lineTo(cx + 48, baseY - 65);
        ctx.quadraticCurveTo(cx + 55, baseY - 70, cx + 50, baseY - 80);
        ctx.quadraticCurveTo(cx + 35, baseY - 150, cx + 30, baseY - 190);
        ctx.closePath();
        ctx.fill();

        // Dress collar
        ctx.fillStyle = '#FFB7C5';
        ctx.beginPath();
        ctx.moveTo(cx - 20, baseY - 195);
        ctx.lineTo(cx, baseY - 175);
        ctx.lineTo(cx + 20, baseY - 195);
        ctx.quadraticCurveTo(cx, baseY - 188, cx - 20, baseY - 195);
        ctx.fill();

        // Dress ribbon
        ctx.fillStyle = '#FF69B4';
        ctx.beginPath(); ctx.ellipse(cx, baseY - 175, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx - 6, baseY - 175); ctx.lineTo(cx - 15, baseY - 165); ctx.lineTo(cx - 5, baseY - 172); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx + 6, baseY - 175); ctx.lineTo(cx + 15, baseY - 165); ctx.lineTo(cx + 5, baseY - 172); ctx.fill();

        // Dress lace
        for (let i = -45; i < 45; i += 12) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.beginPath(); ctx.arc(cx + i, baseY - 68, 6, Math.PI, 0); ctx.fill();
        }

        // -- Arms --
        ctx.fillStyle = '#FFE4C4';
        ctx.beginPath();
        ctx.moveTo(cx - 33, baseY - 185);
        ctx.quadraticCurveTo(cx - 55, baseY - 150, cx - 50, baseY - 120);
        ctx.quadraticCurveTo(cx - 47, baseY - 110, cx - 40, baseY - 115);
        ctx.quadraticCurveTo(cx - 38, baseY - 140, cx - 25, baseY - 175);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx + 33, baseY - 185);
        ctx.quadraticCurveTo(cx + 55, baseY - 150, cx + 50, baseY - 120);
        ctx.quadraticCurveTo(cx + 47, baseY - 110, cx + 40, baseY - 115);
        ctx.quadraticCurveTo(cx + 38, baseY - 140, cx + 25, baseY - 175);
        ctx.closePath();
        ctx.fill();

        // Sleeves
        const sleeveGrad = ctx.createLinearGradient(cx - 40, baseY - 190, cx - 40, baseY - 170);
        sleeveGrad.addColorStop(0, '#FFF0F5');
        sleeveGrad.addColorStop(1, '#FFD1DC');
        ctx.fillStyle = sleeveGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 30, baseY - 195);
        ctx.quadraticCurveTo(cx - 45, baseY - 185, cx - 42, baseY - 170);
        ctx.lineTo(cx - 32, baseY - 170);
        ctx.quadraticCurveTo(cx - 35, baseY - 180, cx - 25, baseY - 185);
        ctx.closePath();
        ctx.fill();

        const sleeveGrad2 = ctx.createLinearGradient(cx + 40, baseY - 190, cx + 40, baseY - 170);
        sleeveGrad2.addColorStop(0, '#FFF0F5');
        sleeveGrad2.addColorStop(1, '#FFD1DC');
        ctx.fillStyle = sleeveGrad2;
        ctx.beginPath();
        ctx.moveTo(cx + 30, baseY - 195);
        ctx.quadraticCurveTo(cx + 45, baseY - 185, cx + 42, baseY - 170);
        ctx.lineTo(cx + 32, baseY - 170);
        ctx.quadraticCurveTo(cx + 35, baseY - 180, cx + 25, baseY - 185);
        ctx.closePath();
        ctx.fill();

        // Hand + flower
        ellipse(cx - 48, baseY - 118, 8, 7, '#FFE4C4');
        ctx.font = '20px serif';
        ctx.fillText('🌸', cx - 58, baseY - 125);

        // -- Neck --
        roundRect(cx - 8, baseY - 205, 16, 18, 4, '#FFE4C4');

        // -- Head --
        const headY = baseY - 270;
        const headR = 55;

        const faceGrad = ctx.createRadialGradient(cx, headY, 5, cx, headY, headR);
        faceGrad.addColorStop(0, '#FFF0E6');
        faceGrad.addColorStop(1, '#FFE4C4');
        ellipse(cx, headY, headR, headR + 5, faceGrad);

        // -- Hair front --
        const hairFrontGrad = ctx.createLinearGradient(cx - 70, headY - 60, cx + 70, headY + 20);
        hairFrontGrad.addColorStop(0, '#FFB7C5');
        hairFrontGrad.addColorStop(0.5, '#FFA0B4');
        hairFrontGrad.addColorStop(1, '#FFD1DC');
        ctx.fillStyle = hairFrontGrad;

        // Hair top
        ctx.beginPath();
        ctx.moveTo(cx - 62, headY - 15);
        ctx.quadraticCurveTo(cx - 65, headY - 50, cx - 40, headY - 62);
        ctx.quadraticCurveTo(cx - 20, headY - 72, cx, headY - 68);
        ctx.quadraticCurveTo(cx + 20, headY - 72, cx + 40, headY - 62);
        ctx.quadraticCurveTo(cx + 65, headY - 50, cx + 62, headY - 15);
        ctx.quadraticCurveTo(cx + 58, headY - 40, cx + 35, headY - 55);
        ctx.quadraticCurveTo(cx, headY - 60, cx - 35, headY - 55);
        ctx.quadraticCurveTo(cx - 58, headY - 40, cx - 62, headY - 15);
        ctx.closePath();
        ctx.fill();

        // Bangs
        ctx.fillStyle = hairFrontGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 45, headY - 45);
        ctx.quadraticCurveTo(cx - 42, headY - 20, cx - 35, headY - 5);
        ctx.quadraticCurveTo(cx - 30, headY - 15, cx - 25, headY - 30);
        ctx.quadraticCurveTo(cx - 30, headY - 45, cx - 45, headY - 45);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx - 25, headY - 50);
        ctx.quadraticCurveTo(cx - 20, headY - 25, cx - 15, headY - 10);
        ctx.quadraticCurveTo(cx - 10, headY - 20, cx - 5, headY - 35);
        ctx.quadraticCurveTo(cx - 10, headY - 50, cx - 25, headY - 50);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx + 5, headY - 35);
        ctx.quadraticCurveTo(cx + 10, headY - 20, cx + 15, headY - 10);
        ctx.quadraticCurveTo(cx + 20, headY - 25, cx + 25, headY - 50);
        ctx.quadraticCurveTo(cx + 10, headY - 50, cx + 5, headY - 35);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx + 25, headY - 30);
        ctx.quadraticCurveTo(cx + 30, headY - 15, cx + 35, headY - 5);
        ctx.quadraticCurveTo(cx + 42, headY - 20, cx + 45, headY - 45);
        ctx.quadraticCurveTo(cx + 30, headY - 45, cx + 25, headY - 30);
        ctx.fill();

        // Side hair
        ctx.beginPath();
        ctx.moveTo(cx - 58, headY - 20);
        ctx.quadraticCurveTo(cx - 68, headY + 10, cx - 65, headY + 50);
        ctx.quadraticCurveTo(cx - 62, headY + 80, cx - 55, headY + 100);
        ctx.lineTo(cx - 45, headY + 95);
        ctx.quadraticCurveTo(cx - 52, headY + 70, cx - 55, headY + 40);
        ctx.quadraticCurveTo(cx - 56, headY + 10, cx - 50, headY - 10);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx + 58, headY - 20);
        ctx.quadraticCurveTo(cx + 68, headY + 10, cx + 65, headY + 50);
        ctx.quadraticCurveTo(cx + 62, headY + 80, cx + 55, headY + 100);
        ctx.lineTo(cx + 45, headY + 95);
        ctx.quadraticCurveTo(cx + 52, headY + 70, cx + 55, headY + 40);
        ctx.quadraticCurveTo(cx + 56, headY + 10, cx + 50, headY - 10);
        ctx.closePath();
        ctx.fill();

        // Hair shine
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(cx - 30, headY - 50);
        ctx.quadraticCurveTo(cx - 25, headY - 40, cx - 20, headY - 25);
        ctx.quadraticCurveTo(cx - 22, headY - 40, cx - 30, headY - 50);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + 15, headY - 48);
        ctx.quadraticCurveTo(cx + 20, headY - 38, cx + 25, headY - 20);
        ctx.quadraticCurveTo(cx + 18, headY - 38, cx + 15, headY - 48);
        ctx.fill();
        ctx.globalAlpha = 1;

        // -- Eyes --
        const eyeY = headY + 5;
        const eyeSpacing = 22;

        function drawEye(ex, ey) {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.ellipse(ex, ey, 16, 18, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#5D4037'; ctx.lineWidth = 1.5; ctx.stroke();

            const irisGrad = ctx.createRadialGradient(ex, ey + 2, 2, ex, ey + 2, 13);
            irisGrad.addColorStop(0, '#5B9BD5');
            irisGrad.addColorStop(0.4, '#4169E1');
            irisGrad.addColorStop(0.8, '#2E4BA6');
            irisGrad.addColorStop(1, '#1A237E');
            ctx.fillStyle = irisGrad;
            ctx.beginPath(); ctx.ellipse(ex, ey + 2, 12, 14, 0, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#0D1B3E';
            ctx.beginPath(); ctx.ellipse(ex, ey + 3, 6, 7, 0, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.ellipse(ex - 5, ey - 4, 5, 6, -0.3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(ex + 4, ey + 5, 2.5, 3, 0, 0, Math.PI * 2); ctx.fill();

            ctx.globalAlpha = 0.7;
            ctx.fillStyle = '#FFFFFF';
            drawStar(ex + 3, ey - 2, 4, 2, 1.5);
            ctx.globalAlpha = 1;

            ctx.strokeStyle = '#5D4037'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.ellipse(ex, ey - 3, 17, 12, 0, Math.PI + 0.2, -0.2); ctx.stroke();

            ctx.lineWidth = 1.5;
            for (let i = 0; i < 3; i++) {
                const angle = -0.6 + i * 0.3;
                const lx = ex + Math.cos(angle) * 17;
                const ly = ey - 3 + Math.sin(angle) * 12;
                ctx.beginPath();
                ctx.moveTo(lx, ly);
                ctx.lineTo(lx + Math.cos(angle - 0.5) * 5, ly + Math.sin(angle - 0.5) * 5);
                ctx.stroke();
            }
        }

        function drawStar(sx, sy, r, points, innerR) {
            ctx.beginPath();
            for (let i = 0; i < points * 2; i++) {
                const rad = (i * Math.PI) / points - Math.PI / 2;
                const radius = i % 2 === 0 ? r : innerR;
                if (i === 0) ctx.moveTo(sx + Math.cos(rad) * radius, sy + Math.sin(rad) * radius);
                else ctx.lineTo(sx + Math.cos(rad) * radius, sy + Math.sin(rad) * radius);
            }
            ctx.closePath(); ctx.fill();
        }

        drawEye(cx - eyeSpacing, eyeY);
        drawEye(cx + eyeSpacing, eyeY);

        // Eyebrows
        ctx.strokeStyle = '#D4897A'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - eyeSpacing - 12, eyeY - 22); ctx.quadraticCurveTo(cx - eyeSpacing, eyeY - 26, cx - eyeSpacing + 12, eyeY - 22); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + eyeSpacing - 12, eyeY - 22); ctx.quadraticCurveTo(cx + eyeSpacing, eyeY - 26, cx + eyeSpacing + 12, eyeY - 22); ctx.stroke();

        // Blush
        ctx.globalAlpha = 0.4;
        ellipse(cx - 35, eyeY + 15, 12, 7, '#FFB7C5');
        ellipse(cx + 35, eyeY + 15, 12, 7, '#FFB7C5');
        ctx.globalAlpha = 1;

        // Nose
        ctx.fillStyle = '#F5C4A8';
        ctx.beginPath();
        ctx.moveTo(cx, eyeY + 12); ctx.lineTo(cx - 3, eyeY + 18);
        ctx.quadraticCurveTo(cx, eyeY + 20, cx + 3, eyeY + 18);
        ctx.closePath(); ctx.fill();

        // Mouth
        ctx.strokeStyle = '#E57373'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 8, eyeY + 28); ctx.quadraticCurveTo(cx, eyeY + 34, cx + 8, eyeY + 28); ctx.stroke();
        ctx.fillStyle = '#FFCDD2';
        ctx.beginPath();
        ctx.moveTo(cx - 7, eyeY + 28); ctx.quadraticCurveTo(cx, eyeY + 33, cx + 7, eyeY + 28);
        ctx.quadraticCurveTo(cx, eyeY + 30, cx - 7, eyeY + 28); ctx.fill();

        // Hair bow
        const bowX = cx + 40, bowY = headY - 40;
        ctx.fillStyle = '#FF69B4';
        ctx.beginPath(); ctx.moveTo(bowX, bowY); ctx.quadraticCurveTo(bowX - 18, bowY - 12, bowX - 10, bowY + 5); ctx.quadraticCurveTo(bowX - 5, bowY + 8, bowX, bowY); ctx.fill();
        ctx.beginPath(); ctx.moveTo(bowX, bowY); ctx.quadraticCurveTo(bowX + 18, bowY - 12, bowX + 10, bowY + 5); ctx.quadraticCurveTo(bowX + 5, bowY + 8, bowX, bowY); ctx.fill();
        ellipse(bowX, bowY, 4, 4, '#FF1493');
        ctx.fillStyle = '#FF69B4';
        ctx.beginPath(); ctx.moveTo(bowX - 2, bowY + 3); ctx.lineTo(bowX - 8, bowY + 18); ctx.lineTo(bowX, bowY + 8); ctx.fill();
        ctx.beginPath(); ctx.moveTo(bowX + 2, bowY + 3); ctx.lineTo(bowX + 8, bowY + 18); ctx.lineTo(bowX, bowY + 8); ctx.fill();

        // Deco
        ctx.globalAlpha = 0.7;
        ctx.font = '16px serif';
        [['✨', cx - 80, baseY - 300], ['🌸', cx + 80, baseY - 310], ['♡', cx - 90, baseY - 150], ['✦', cx + 95, baseY - 200]].forEach(([t, x, y]) => ctx.fillText(t, x, y));
        ctx.globalAlpha = 1;

        // Hearts
        ctx.fillStyle = '#FF69B4';
        ctx.globalAlpha = 0.5;
        drawHeart(cx - 70, baseY - 250, 6);
        drawHeart(cx + 75, baseY - 280, 5);
        drawHeart(cx - 85, baseY - 180, 4);
        ctx.globalAlpha = 1;
    }

    function drawHeart(x, y, size) {
        const ctx = document.getElementById('characterCanvas').getContext('2d');
        ctx.beginPath();
        ctx.moveTo(x, y + size / 4);
        ctx.quadraticCurveTo(x, y, x + size / 2, y);
        ctx.quadraticCurveTo(x + size, y, x + size, y + size / 4);
        ctx.quadraticCurveTo(x + size, y + size / 2, x + size / 2, y + size * 0.75);
        ctx.lineTo(x, y + size / 4);
        ctx.moveTo(x, y + size / 4);
        ctx.quadraticCurveTo(x, y, x - size / 2, y);
        ctx.quadraticCurveTo(x - size, y, x - size, y + size / 4);
        ctx.quadraticCurveTo(x - size, y + size / 2, x - size / 2, y + size * 0.75);
        ctx.lineTo(x, y + size / 4);
        ctx.fill();
    }

    // ========================================
    // 2. 樱花飘落动画
    // ========================================
    const sakuraCanvas = document.getElementById('sakuraCanvas');
    const sCtx = sakuraCanvas ? sakuraCanvas.getContext('2d') : null;
    let sakuraPetals = [];

    function resizeSakuraCanvas() {
        if (!sakuraCanvas) return;
        sakuraCanvas.width = window.innerWidth;
        sakuraCanvas.height = window.innerHeight;
    }

    function createPetal() {
        return {
            x: Math.random() * window.innerWidth,
            y: -20,
            size: Math.random() * 10 + 6,
            speedX: Math.random() * 1 - 0.5,
            speedY: Math.random() * 1.5 + 0.5,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.03,
            opacity: Math.random() * 0.4 + 0.3,
            color: ['#FFB7C5', '#FFDAE0', '#FFC0CB', '#FFD1DC', '#FFF0F5'][Math.floor(Math.random() * 5)],
            swayAmplitude: Math.random() * 2 + 1,
            swaySpeed: Math.random() * 0.02 + 0.01,
            time: Math.random() * 100
        };
    }

    function drawPetal(petal) {
        if (!sCtx) return;
        sCtx.save();
        sCtx.translate(petal.x, petal.y);
        sCtx.rotate(petal.rotation);
        sCtx.globalAlpha = petal.opacity;
        sCtx.fillStyle = petal.color;
        sCtx.beginPath();
        sCtx.moveTo(0, 0);
        sCtx.quadraticCurveTo(petal.size * 0.8, -petal.size * 0.5, petal.size, 0);
        sCtx.quadraticCurveTo(petal.size * 0.8, petal.size * 0.3, 0, petal.size * 0.1);
        sCtx.quadraticCurveTo(-petal.size * 0.3, petal.size * 0.3, -petal.size * 0.2, 0);
        sCtx.quadraticCurveTo(-petal.size * 0.3, -petal.size * 0.3, 0, 0);
        sCtx.closePath();
        sCtx.fill();
        sCtx.globalAlpha = petal.opacity * 0.3;
        sCtx.fillStyle = '#FFFFFF';
        sCtx.beginPath(); sCtx.ellipse(petal.size * 0.3, -petal.size * 0.1, petal.size * 0.2, petal.size * 0.1, 0, 0, Math.PI * 2); sCtx.fill();
        sCtx.restore();
    }

    function animateSakura() {
        if (!sCtx) return;
        sCtx.clearRect(0, 0, sakuraCanvas.width, sakuraCanvas.height);
        if (sakuraPetals.length < 35 && Math.random() < 0.05) sakuraPetals.push(createPetal());
        sakuraPetals.forEach((petal, index) => {
            petal.time += 1;
            petal.x += petal.speedX + Math.sin(petal.time * petal.swaySpeed) * petal.swayAmplitude;
            petal.y += petal.speedY;
            petal.rotation += petal.rotSpeed;
            if (petal.y > window.innerHeight + 20) sakuraPetals[index] = createPetal();
            drawPetal(petal);
        });
        requestAnimationFrame(animateSakura);
    }

    // ========================================
    // 3. 消息系统 (Supabase 云端 + localStorage 降级)
    // ========================================
    const LOCAL_STORAGE_KEY = 'treehole_messages';
    const LOCAL_ACTIONS_KEY = 'treehole_my_actions';
    let selectedAvatar = '🐱';
    let selectedMood = { name: 'happy', label: '开心 ☀️', color: '#FFD700' };

    const moodMap = {
        happy: { label: '开心 ☀️', color: '#FFD700' },
        sad: { label: '难过 🌧️', color: '#87CEEB' },
        love: { label: '恋爱 💕', color: '#FF69B4' },
        tired: { label: '疲惫 🌙', color: '#DDA0DD' },
        anxious: { label: '焦虑 🍃', color: '#98FB98' }
    };

    const anonymousNames = [
        '匿名的小猫', '树洞精灵', '路过的微风', '迷路的星星',
        '梦里的云朵', '花丛里的蝴蝶', '月光下的兔子', '森林的守望者',
        '温暖的阳光', '夜空中的萤火虫', '雨后的彩虹', '飘落的樱花'
    ];

    const warmReplies = [
        '你不是一个人在战斗哦~ 🌸',
        '抱抱你，一切都会好起来的 ♡',
        '谢谢你愿意说出来，你很勇敢！✨',
        '树洞在认真倾听你的每一句话 🌳',
        '即使是乌云，也遮不住太阳~ ☀️',
        '你值得世界上所有的温柔 🌷',
        '慢慢来，不着急，你已经做得很好了 🍃',
        '每一个你，都值得被温柔以待 💕'
    ];

    function getMyActions() {
        try {
            return JSON.parse(localStorage.getItem(LOCAL_ACTIONS_KEY) || '{}');
        } catch { return {}; }
    }

    function saveMyActions(actions) {
        localStorage.setItem(LOCAL_ACTIONS_KEY, JSON.stringify(actions));
    }

    // -- Cloud (Supabase) --
    async function loadMessagesCloud() {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50);
        if (error) { console.error('[树洞] 读取消息失败', error); return []; }
        return data || [];
    }

    async function insertMessageCloud(msg) {
        const { error } = await supabase.from('messages').insert([msg]);
        if (error) console.error('[树洞] 发送消息失败', error);
        return !error;
    }

    async function updateMessageCloud(id, updates) {
        const { error } = await supabase.from('messages').update(updates).eq('id', id);
        if (error) console.error('[树洞] 更新消息失败', error);
        return !error;
    }

    function subscribeRealtime() {
        if (!supabase) return;
        supabase
            .channel('messages-channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
                renderMessages();
            })
            .subscribe();
    }

    // -- Local (localStorage fallback) --
    function loadMessagesLocal() {
        try {
            return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
        } catch { return []; }
    }

    function saveMessagesLocal(messages) {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(messages));
    }

    // -- Unified API --
    async function loadMessages() {
        if (useCloud) return loadMessagesCloud();
        return loadMessagesLocal();
    }

    function getRandomName() {
        return anonymousNames[Math.floor(Math.random() * anonymousNames.length)];
    }

    function getRandomReply() {
        return warmReplies[Math.floor(Math.random() * warmReplies.length)];
    }

    function formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        if (minutes < 1) return '刚刚';
        if (minutes < 60) return `${minutes}分钟前`;
        if (hours < 24) return `${hours}小时前`;
        if (days < 7) return `${days}天前`;
        return `${date.getMonth() + 1}月${date.getDate()}日`;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function createMessageCard(msg) {
        const myActions = getMyActions();
        const myLiked = myActions[`like_${msg.id}`];
        const myHugged = myActions[`hug_${msg.id}`];
        const moodInfo = moodMap[msg.mood] || moodMap.happy;
        const time = formatTime(msg.created_at || msg.timestamp);

        const card = document.createElement('div');
        card.className = 'message-card';
        card.innerHTML = `
            <div class="message-card-header">
                <div class="message-avatar-info">
                    <div class="message-avatar">${msg.avatar}</div>
                    <div>
                        <div class="message-name">${escapeHtml(msg.name)}</div>
                        <span class="message-mood" style="background:${moodInfo.color}22;color:${moodInfo.color};border:1px solid ${moodInfo.color}44">${moodInfo.label}</span>
                    </div>
                </div>
                <span class="message-time">${time}</span>
            </div>
            <div class="message-content">${escapeHtml(msg.content)}</div>
            ${msg.reply ? `<div style="background:#FFF5EE;border-radius:12px;padding:10px 14px;margin-top:8px;font-size:13px;color:#8D6E63;border-left:3px solid #FFB7C5">
                <span style="font-weight:bold;color:#FF69B4">🌸 树洞回复：</span>${escapeHtml(msg.reply)}
            </div>` : ''}
            <div class="message-card-footer">
                <button class="message-action hug-btn ${myHugged ? 'liked' : ''}" data-id="${msg.id}" title="给一个温暖的拥抱">
                    🤗 <span class="hug-count">${msg.hugs || 0}</span>
                </button>
                <button class="message-action like-btn ${myLiked ? 'liked' : ''}" data-id="${msg.id}" title="温暖你">
                    ${myLiked ? '❤️' : '🤍'} <span class="like-count">${msg.likes || 0}</span>
                </button>
            </div>
        `;
        return card;
    }

    async function renderMessages() {
        const list = document.getElementById('messagesList');
        const empty = document.getElementById('emptyState');
        if (!list) return;

        const messages = await loadMessages();
        list.innerHTML = '';

        if (!messages.length) {
            if (empty) empty.style.display = 'block';
            return;
        }

        if (empty) empty.style.display = 'none';
        messages.forEach(msg => list.appendChild(createMessageCard(msg)));
        attachMessageActions();
    }

    function attachMessageActions() {
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', async function () {
                const id = this.dataset.id;
                const actions = getMyActions();
                const key = `like_${id}`;

                if (actions[key]) {
                    showToast('你已经温暖过 TA 了哦~ 💕');
                    return;
                }

                actions[key] = true;
                saveMyActions(actions);

                if (useCloud) {
                    const { data } = await supabase.from('messages').select('likes').eq('id', id).single();
                    if (data) await updateMessageCloud(id, { likes: (data.likes || 0) + 1 });
                } else {
                    const msgs = loadMessagesLocal();
                    const msg = msgs.find(m => m.id === id);
                    if (msg) { msg.likes = (msg.likes || 0) + 1; saveMessagesLocal(msgs); }
                }
                await renderMessages();
                showToast('送出了一份温暖 ❤️');
            });
        });

        document.querySelectorAll('.hug-btn').forEach(btn => {
            btn.addEventListener('click', async function () {
                const id = this.dataset.id;
                const actions = getMyActions();
                const key = `hug_${id}`;

                if (actions[key]) {
                    showToast('你已经抱过 TA 了哦~ 🤗');
                    return;
                }

                actions[key] = true;
                saveMyActions(actions);

                if (useCloud) {
                    const { data } = await supabase.from('messages').select('hugs').eq('id', id).single();
                    if (data) await updateMessageCloud(id, { hugs: (data.hugs || 0) + 1 });
                } else {
                    const msgs = loadMessagesLocal();
                    const msg = msgs.find(m => m.id === id);
                    if (msg) { msg.hugs = (msg.hugs || 0) + 1; saveMessagesLocal(msgs); }
                }
                await renderMessages();
                showToast('送出了一个温暖的拥抱 🤗');
            });
        });
    }

    async function submitMessage() {
        const input = document.getElementById('messageInput');
        if (!input) return;
        const content = input.value.trim();

        if (!content) {
            showToast('写点什么再投入树洞吧~ 🌸');
            input.focus();
            return;
        }

        const btn = document.getElementById('submitBtn');
        if (btn) { btn.disabled = true; btn.querySelector('.btn-text').textContent = '投递中...'; }

        const newMsg = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            avatar: selectedAvatar,
            name: getRandomName(),
            mood: selectedMood.name,
            content: content,
            reply: Math.random() > 0.3 ? getRandomReply() : '',
            likes: 0,
            hugs: 0,
            created_at: new Date().toISOString()
        };

        let success = false;
        if (useCloud) {
            success = await insertMessageCloud(newMsg);
        } else {
            const msgs = loadMessagesLocal();
            msgs.push({ ...newMsg, timestamp: Date.now() });
            saveMessagesLocal(msgs);
            success = true;
        }

        if (btn) { btn.disabled = false; btn.querySelector('.btn-text').textContent = '投入树洞'; }

        if (success) {
            input.value = '';
            document.getElementById('charCount').textContent = '0';
            await renderMessages();
            showToast('心事已被树洞温柔收下~ 💕');
            updateSpeechBubble('谢谢你的信任 ♡');
            setTimeout(() => updateSpeechBubble('欢迎来到温暖树洞~\n把心事告诉我吧 ♡'), 4000);
        } else {
            showToast('发送失败了，请稍后再试~ 🌧️');
        }
    }

    // ========================================
    // 4. 音乐播放器
    // ========================================
    function initMusicPlayer() {
        const audio = document.getElementById('bgMusic');
        const toggleBtn = document.getElementById('musicToggle');
        const disc = document.getElementById('musicDisc');
        const panel = document.getElementById('musicPanel');
        const status = document.getElementById('musicStatus');
        const progressFill = document.getElementById('progressFill');
        const currentTimeEl = document.getElementById('currentTime');
        const totalTimeEl = document.getElementById('totalTime');
        const volumeSlider = document.getElementById('volumeSlider');
        const progressBar = document.getElementById('musicProgress');
        if (!audio || !toggleBtn) return;

        let isPlaying = false;
        let panelOpen = false;
        audio.volume = 0.6;

        function formatAudioTime(sec) {
            if (isNaN(sec)) return '0:00';
            const m = Math.floor(sec / 60);
            const s = Math.floor(sec % 60);
            return `${m}:${s.toString().padStart(2, '0')}`;
        }

        toggleBtn.addEventListener('click', () => {
            if (isPlaying) {
                audio.pause();
                isPlaying = false;
                disc.classList.remove('spinning');
                if (status) status.textContent = '已暂停';
            } else {
                audio.play().then(() => {
                    isPlaying = true;
                    disc.classList.add('spinning');
                    if (status) status.textContent = '播放中';
                }).catch(() => {
                    if (status) status.textContent = '无法播放';
                });
            }
        });

        toggleBtn.addEventListener('dblclick', () => {
            panelOpen = !panelOpen;
            if (panel) panel.classList.toggle('show', panelOpen);
        });

        audio.addEventListener('timeupdate', () => {
            if (audio.duration && progressFill) progressFill.style.width = (audio.currentTime / audio.duration) * 100 + '%';
            if (currentTimeEl) currentTimeEl.textContent = formatAudioTime(audio.currentTime);
        });

        audio.addEventListener('loadedmetadata', () => {
            if (totalTimeEl) totalTimeEl.textContent = formatAudioTime(audio.duration);
        });

        if (progressBar) {
            progressBar.addEventListener('click', (e) => {
                const rect = progressBar.getBoundingClientRect();
                if (audio.duration) audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
            });
        }

        if (volumeSlider) {
            volumeSlider.addEventListener('input', () => { audio.volume = volumeSlider.value / 100; });
        }
    }

    // ========================================
    // 5. UI 交互
    // ========================================
    function showToast(text) {
        const toast = document.getElementById('toast');
        const toastText = document.getElementById('toastText');
        if (!toast) return;
        if (toastText) toastText.textContent = text;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    }

    function updateSpeechBubble(text) {
        const bubble = document.getElementById('speechBubble');
        if (!bubble) return;
        bubble.innerHTML = text.split('\n').map((l, i, a) =>
            `<p ${i === a.length - 1 ? 'class="heart-text"' : ''}>${l}</p>`
        ).join('');
    }

    function initAvatarSelection() {
        document.querySelectorAll('.avatar-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                document.querySelectorAll('.avatar-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                selectedAvatar = this.dataset.avatar;
            });
        });
    }

    function initMoodSelection() {
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                selectedMood = { name: this.dataset.mood, ...moodMap[this.dataset.mood] };
            });
        });
    }

    function initCharCount() {
        const input = document.getElementById('messageInput');
        const count = document.getElementById('charCount');
        if (!input || !count) return;
        input.addEventListener('input', () => { count.textContent = input.value.length; });
    }

    function initSubmit() {
        const btn = document.getElementById('submitBtn');
        if (btn) btn.addEventListener('click', submitMessage);
        const input = document.getElementById('messageInput');
        if (input) input.addEventListener('keydown', (e) => { if (e.ctrlKey && e.key === 'Enter') submitMessage(); });
    }

    // ========================================
    // 6. 温暖语录轮播
    // ========================================
    const quotes = [
        '每一次倾诉，都是一次温柔地拥抱自己',
        '你不需要完美，只需要真实',
        '即使世界很大，也会有人在乎你的小情绪',
        '难过的时候，就让眼泪流下来吧',
        '你已经做得够好了，辛苦了',
        '今天也要好好爱自己哦',
        '不管发生什么，你都值得被爱',
        '慢慢来，花开总有时',
        '你的笑容，是这个世界最美的风景',
        '每一天都是崭新的开始'
    ];

    function rotateQuote() {
        const el = document.getElementById('quoteText');
        if (!el) return;
        let idx = 0;
        el.style.transition = 'opacity 0.5s ease';
        setInterval(() => {
            idx = (idx + 1) % quotes.length;
            el.style.opacity = '0';
            setTimeout(() => { el.textContent = quotes[idx]; el.style.opacity = '1'; }, 500);
        }, 8000);
    }

    // ========================================
    // 7. 角色互动
    // ========================================
    function initCharacterInteraction() {
        const canvas = document.getElementById('characterCanvas');
        if (!canvas) return;
        const speechTexts = [
            '欢迎来到温暖树洞~\n把心事告诉我吧 ♡',
            '你今天过得怎么样呀？',
            '有什么烦恼尽管说出来哦~',
            '不管开心还是难过\n我都在这里陪你 ♡',
            '你是最棒的！加油！✨',
            '记得要好好吃饭\n好好休息哦~',
            '抱抱你~ 🤗'
        ];
        let speechIdx = 0;
        canvas.style.cursor = 'pointer';
        canvas.addEventListener('click', () => {
            speechIdx = (speechIdx + 1) % speechTexts.length;
            updateSpeechBubble(speechTexts[speechIdx]);
        });
    }

    // ========================================
    // 初始化
    // ========================================
    async function init() {
        initSupabase();
        resizeSakuraCanvas();
        window.addEventListener('resize', resizeSakuraCanvas);
        drawCharacter();
        animateSakura();
        initAvatarSelection();
        initMoodSelection();
        initCharCount();
        initSubmit();
        initMusicPlayer();
        initCharacterInteraction();
        rotateQuote();
        await renderMessages();

        const charCanvas = document.getElementById('characterCanvas');
        if (charCanvas) charCanvas.style.animation = 'characterIdle 3s ease-in-out infinite';
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
