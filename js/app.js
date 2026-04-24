/* ============================================
   温暖树洞 — 主应用脚本
   ============================================ */
(function () {
    'use strict';

    // ★ Supabase 配置
    const SUPABASE_URL = 'https://sbfqedgznlvnpbhccdsw.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNiZnFlZGd6bmx2bnBiaGNjZHN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwMjcxNDEsImV4cCI6MjA5MjYwMzE0MX0.YplaVwhukmcpPATGDg8YyynbNfaP4F4vzD3_bbTE8os';
    let supabase = null;
    let useCloud = false;

    function initSupabase() {
        if (SUPABASE_URL === 'YOUR_SUPABASE_URL') return;
        try {
            supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            useCloud = true;
            supabase.channel('msg').on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => renderMessages()).subscribe();
        } catch (e) { console.warn('Supabase init failed', e); }
    }

    // ========================================
    // 1. 樱花飘落动画
    // ========================================
    const sakuraCanvas = document.getElementById('sakuraCanvas');
    const sCtx = sakuraCanvas ? sakuraCanvas.getContext('2d') : null;
    let petals = [];

    function resizeCanvas() {
        if (!sakuraCanvas) return;
        sakuraCanvas.width = window.innerWidth;
        sakuraCanvas.height = window.innerHeight;
    }

    function newPetal() {
        return {
            x: Math.random() * window.innerWidth, y: -20,
            size: Math.random() * 10 + 6,
            dx: Math.random() - 0.5, dy: Math.random() * 1.5 + 0.5,
            rot: Math.random() * Math.PI * 2, dRot: (Math.random() - 0.5) * 0.03,
            alpha: Math.random() * 0.4 + 0.3,
            color: ['#FFB7C5','#FFDAE0','#FFC0CB','#FFD1DC','#FFF0F5'][~~(Math.random()*5)],
            sway: Math.random() * 2 + 1, swaySpd: Math.random() * 0.02 + 0.01, t: Math.random() * 100
        };
    }

    function drawPetal(p) {
        sCtx.save();
        sCtx.translate(p.x, p.y);
        sCtx.rotate(p.rot);
        sCtx.globalAlpha = p.alpha;
        sCtx.fillStyle = p.color;
        sCtx.beginPath();
        sCtx.moveTo(0, 0);
        sCtx.quadraticCurveTo(p.size * 0.8, -p.size * 0.5, p.size, 0);
        sCtx.quadraticCurveTo(p.size * 0.8, p.size * 0.3, 0, p.size * 0.1);
        sCtx.quadraticCurveTo(-p.size * 0.3, p.size * 0.3, -p.size * 0.2, 0);
        sCtx.quadraticCurveTo(-p.size * 0.3, -p.size * 0.3, 0, 0);
        sCtx.closePath();
        sCtx.fill();
        sCtx.globalAlpha = p.alpha * 0.3;
        sCtx.fillStyle = '#FFF';
        sCtx.beginPath();
        sCtx.ellipse(p.size * 0.3, -p.size * 0.1, p.size * 0.2, p.size * 0.1, 0, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.restore();
    }

    function animateSakura() {
        if (!sCtx) return;
        sCtx.clearRect(0, 0, sakuraCanvas.width, sakuraCanvas.height);
        if (petals.length < 35 && Math.random() < 0.05) petals.push(newPetal());
        petals.forEach((p, i) => {
            p.t++;
            p.x += p.dx + Math.sin(p.t * p.swaySpd) * p.sway;
            p.y += p.dy;
            p.rot += p.dRot;
            if (p.y > window.innerHeight + 20) petals[i] = newPetal();
            drawPetal(p);
        });
        requestAnimationFrame(animateSakura);
    }

    // ========================================
    // 2. 消息系统
    // ========================================
    const LOCAL_KEY = 'treehole_messages';
    const ACTIONS_KEY = 'treehole_actions';
    let selectedAvatar = '🐱';
    let selectedMood = { name: 'happy' };

    const moodMap = {
        happy:   { label: '开心 ☀️', color: '#FFD700' },
        sad:     { label: '难过 🌧️', color: '#87CEEB' },
        love:    { label: '恋爱 💕', color: '#FF69B4' },
        tired:   { label: '疲惫 🌙', color: '#DDA0DD' },
        anxious: { label: '焦虑 🍃', color: '#98FB98' }
    };

    const names = ['匿名的小猫','树洞精灵','路过的微风','迷路的星星','梦里的云朵','花丛里的蝴蝶','月光下的兔子','森林的守望者','温暖的阳光','雨后的彩虹','飘落的樱花','夜空中的萤火虫'];
    const replies = ['你不是一个人在战斗哦~ 🌸','抱抱你，一切都会好起来的 ♡','谢谢你愿意说出来，你很勇敢！✨','树洞在认真倾听你的每一句话 🌳','即使是乌云，也遮不住太阳~ ☀️','你值得世界上所有的温柔 🌷','慢慢来，不着急，你已经做得很好了 🍃','每一个你，都值得被温柔以待 💕'];

    function getActions() { try { return JSON.parse(localStorage.getItem(ACTIONS_KEY)||'{}'); } catch { return {}; } }
    function saveActions(a) { localStorage.setItem(ACTIONS_KEY, JSON.stringify(a)); }
    function localMsgs() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY)||'[]'); } catch { return []; } }
    function saveLocal(m) { localStorage.setItem(LOCAL_KEY, JSON.stringify(m)); }

    async function loadMessages() {
        if (useCloud) {
            const { data } = await supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(50);
            return data || [];
        }
        return localMsgs().sort((a, b) => b.timestamp - a.timestamp);
    }

    function fmtTime(ts) {
        const d = new Date(ts), now = new Date(), diff = now - d;
        const min = ~~(diff/60000), hr = ~~(diff/3600000), day = ~~(diff/86400000);
        if (min < 1) return '刚刚';
        if (min < 60) return `${min}分钟前`;
        if (hr < 24) return `${hr}小时前`;
        if (day < 7) return `${day}天前`;
        return `${d.getMonth()+1}月${d.getDate()}日`;
    }

    function esc(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

    function makeCard(msg) {
        const act = getActions();
        const mood = moodMap[msg.mood] || moodMap.happy;
        const liked = act[`like_${msg.id}`];
        const hugged = act[`hug_${msg.id}`];

        const el = document.createElement('div');
        el.className = 'message-card';
        el.innerHTML = `
            <div class="msg-header">
                <div class="msg-user">
                    <div class="msg-avatar">${msg.avatar}</div>
                    <div>
                        <div class="msg-name">${esc(msg.name)}</div>
                        <span class="msg-mood" style="background:${mood.color}22;color:${mood.color};border:1px solid ${mood.color}44">${mood.label}</span>
                    </div>
                </div>
                <span class="msg-time">${fmtTime(msg.created_at||msg.timestamp)}</span>
            </div>
            <div class="msg-content">${esc(msg.content)}</div>
            ${msg.reply ? `<div class="msg-reply"><b>🌸 树洞回复：</b>${esc(msg.reply)}</div>` : ''}
            <div class="msg-footer">
                <button class="msg-action hug-btn ${hugged?'done':''}" data-id="${msg.id}">🤗 ${msg.hugs||0}</button>
                <button class="msg-action like-btn ${liked?'done':''}" data-id="${msg.id}">${liked?'❤️':'🤍'} ${msg.likes||0}</button>
            </div>`;
        return el;
    }

    async function renderMessages() {
        const list = document.getElementById('messagesList');
        const empty = document.getElementById('emptyState');
        if (!list) return;
        const msgs = await loadMessages();
        list.innerHTML = '';
        if (!msgs.length) { if (empty) empty.style.display = 'block'; return; }
        if (empty) empty.style.display = 'none';
        msgs.forEach(m => list.appendChild(makeCard(m)));

        list.querySelectorAll('.like-btn').forEach(btn => btn.addEventListener('click', async function () {
            const id = this.dataset.id, act = getActions(), key = `like_${id}`;
            if (act[key]) { toast('你已经温暖过 TA 了哦~ 💕'); return; }
            act[key] = true; saveActions(act);
            if (useCloud) {
                const { data } = await supabase.from('messages').select('likes').eq('id', id).single();
                if (data) await supabase.from('messages').update({ likes: (data.likes||0)+1 }).eq('id', id);
            } else { const ms = localMsgs(), m = ms.find(x=>x.id===id); if(m){m.likes=(m.likes||0)+1;saveLocal(ms);} }
            await renderMessages(); toast('送出了一份温暖 ❤️');
        }));

        list.querySelectorAll('.hug-btn').forEach(btn => btn.addEventListener('click', async function () {
            const id = this.dataset.id, act = getActions(), key = `hug_${id}`;
            if (act[key]) { toast('你已经抱过 TA 了哦~ 🤗'); return; }
            act[key] = true; saveActions(act);
            if (useCloud) {
                const { data } = await supabase.from('messages').select('hugs').eq('id', id).single();
                if (data) await supabase.from('messages').update({ hugs: (data.hugs||0)+1 }).eq('id', id);
            } else { const ms = localMsgs(), m = ms.find(x=>x.id===id); if(m){m.hugs=(m.hugs||0)+1;saveLocal(ms);} }
            await renderMessages(); toast('送出了一个温暖的拥抱 🤗');
        }));
    }

    async function submitMessage() {
        const input = document.getElementById('messageInput');
        if (!input) return;
        const content = input.value.trim();
        if (!content) { toast('写点什么再投入树洞吧~ 🌸'); input.focus(); return; }

        const btn = document.getElementById('submitBtn');
        if (btn) { btn.disabled = true; btn.querySelector('.btn-text').textContent = '投递中...'; }

        const msg = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2,6),
            avatar: selectedAvatar,
            name: names[~~(Math.random()*names.length)],
            mood: selectedMood.name,
            content,
            reply: Math.random() > 0.3 ? replies[~~(Math.random()*replies.length)] : '',
            likes: 0, hugs: 0,
            created_at: new Date().toISOString()
        };

        let ok = false;
        if (useCloud) {
            const { error } = await supabase.from('messages').insert([msg]);
            ok = !error;
        } else {
            const ms = localMsgs(); ms.push({ ...msg, timestamp: Date.now() }); saveLocal(ms); ok = true;
        }

        if (btn) { btn.disabled = false; btn.querySelector('.btn-text').textContent = '投入树洞'; }
        if (ok) {
            input.value = ''; document.getElementById('charCount').textContent = '0';
            await renderMessages();
            toast('心事已被树洞温柔收下~ 💕');
            updateBubble('谢谢你的信任 ♡');
            setTimeout(() => updateBubble('欢迎来到温暖树洞~\n把心事告诉我吧 ♡'), 4000);
        } else { toast('发送失败了，请稍后再试~ 🌧️'); }
    }

    // ========================================
    // 3. 音乐播放器
    // ========================================
    function initMusic() {
        const audio = document.getElementById('bgMusic');
        const toggle = document.getElementById('musicToggle');
        const disc = document.getElementById('musicDisc');
        const panel = document.getElementById('musicPanel');
        const status = document.getElementById('musicStatus');
        const fill = document.getElementById('progressFill');
        const curEl = document.getElementById('currentTime');
        const totEl = document.getElementById('totalTime');
        const vol = document.getElementById('volumeSlider');
        const prog = document.getElementById('musicProgress');
        if (!audio || !toggle) return;

        let playing = false, panelOpen = false;
        audio.volume = 0.6;

        const fmt = s => isNaN(s) ? '0:00' : `${~~(s/60)}:${(~~(s%60)).toString().padStart(2,'0')}`;

        toggle.addEventListener('click', () => {
            if (playing) { audio.pause(); playing = false; disc.classList.remove('spinning'); if(status) status.textContent='已暂停'; }
            else audio.play().then(() => { playing = true; disc.classList.add('spinning'); if(status) status.textContent='播放中'; }).catch(() => { if(status) status.textContent='无法播放'; });
        });

        toggle.addEventListener('dblclick', () => { panelOpen = !panelOpen; if(panel) panel.classList.toggle('show', panelOpen); });

        audio.addEventListener('timeupdate', () => {
            if (audio.duration && fill) fill.style.width = (audio.currentTime/audio.duration)*100 + '%';
            if (curEl) curEl.textContent = fmt(audio.currentTime);
        });
        audio.addEventListener('loadedmetadata', () => { if(totEl) totEl.textContent = fmt(audio.duration); });
        if (prog) prog.addEventListener('click', e => { const r = prog.getBoundingClientRect(); if(audio.duration) audio.currentTime = ((e.clientX-r.left)/r.width)*audio.duration; });
        if (vol) vol.addEventListener('input', () => { audio.volume = vol.value/100; });
    }

    // ========================================
    // 4. UI
    // ========================================
    function toast(text) {
        const t = document.getElementById('toast'), tt = document.getElementById('toastText');
        if (!t) return;
        if (tt) tt.textContent = text;
        t.classList.add('show');
        setTimeout(() => t.classList.remove('show'), 2500);
    }

    function updateBubble(text) {
        const b = document.getElementById('speechBubble');
        if (!b) return;
        b.innerHTML = text.split('\n').map((l,i,a) => `<p ${i===a.length-1?'class="heart-text"':''}>${l}</p>`).join('') + '<div class="bubble-tail"></div>';
    }

    // ========================================
    // 5. 角色互动
    // ========================================
    function initCharaClick() {
        const wrap = document.querySelector('.hero-illustration');
        if (!wrap) return;
        const lines = [
            '欢迎来到温暖树洞~\n把心事告诉我吧 ♡',
            '你今天过得怎么样呀？',
            '有什么烦恼尽管说出来哦~',
            '不管开心还是难过\n我都在这里陪你 ♡',
            '你是最棒的！加油！✨',
            '记得好好吃饭\n好好休息哦~',
            '抱抱你~ 🤗'
        ];
        let idx = 0;
        wrap.addEventListener('click', () => { idx = (idx + 1) % lines.length; updateBubble(lines[idx]); });
    }

    // ========================================
    // 6. 语录轮播
    // ========================================
    const quotes = ['每一次倾诉，都是一次温柔地拥抱自己','你不需要完美，只需要真实','即使世界很大，也会有人在乎你的小情绪','难过的时候，就让眼泪流下来吧','你已经做得够好了，辛苦了','今天也要好好爱自己哦','不管发生什么，你都值得被爱','慢慢来，花开总有时','你的笑容，是这个世界最美的风景','每一天都是崭新的开始'];

    function rotateQuote() {
        const el = document.getElementById('quoteText');
        if (!el) return;
        let i = 0;
        el.style.transition = 'opacity 0.5s';
        setInterval(() => { i = (i+1)%quotes.length; el.style.opacity='0'; setTimeout(()=>{el.textContent=quotes[i];el.style.opacity='1';},500); }, 8000);
    }

    // ========================================
    // Init
    // ========================================
    async function init() {
        initSupabase();
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        animateSakura();

        document.querySelectorAll('.avatar-btn').forEach(b => b.addEventListener('click', function() {
            document.querySelectorAll('.avatar-btn').forEach(x => x.classList.remove('active'));
            this.classList.add('active'); selectedAvatar = this.dataset.avatar;
        }));
        document.querySelectorAll('.mood-btn').forEach(b => b.addEventListener('click', function() {
            document.querySelectorAll('.mood-btn').forEach(x => x.classList.remove('active'));
            this.classList.add('active'); selectedMood = { name: this.dataset.mood };
        }));

        const input = document.getElementById('messageInput');
        const count = document.getElementById('charCount');
        if (input && count) input.addEventListener('input', () => { count.textContent = input.value.length; });

        const btn = document.getElementById('submitBtn');
        if (btn) btn.addEventListener('click', submitMessage);
        if (input) input.addEventListener('keydown', e => { if (e.ctrlKey && e.key === 'Enter') submitMessage(); });

        initMusic();
        initCharaClick();
        rotateQuote();
        await renderMessages();
    }

    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
