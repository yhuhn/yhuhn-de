(() => {
    const STATUS_TEXT = {
        online:  'Available',
        idle:    'Absent',
        dnd:     'Do not disturb',
        offline: 'Offline'
    };

    const $ = id => document.getElementById(id);
    const elAvatar = $('aboutAvatar');
    const elStatus = $('aboutStatusDot');
    const state = { status: 'offline', desktop: false, mobile: false };

    function paintStatus() {
        elStatus.dataset.status = state.status;

        elStatus.querySelector('.i-desktop').classList.toggle('on', state.desktop || !state.mobile);
        elStatus.querySelector('.i-mobile').classList.toggle('on', state.mobile && !state.desktop);

        const devices = [state.desktop && 'Desktop', state.mobile && 'Phone']
            .filter(Boolean)
            .join(' & ');
        elStatus.dataset.tip = (STATUS_TEXT[state.status] || state.status)
            + (devices ? ' (' + devices + ')' : '');
    }

    function render(d) {
        const u = d.discord_user;
        if (!u) return;

        $('aboutName').textContent = '@' + u.username;
        $('aboutDisplay').textContent = u.display_name || u.global_name || u.username;

        state.status  = d.discord_status || 'offline';
        state.desktop = !!d.active_on_discord_desktop;
        state.mobile  = !!d.active_on_discord_mobile;
        paintStatus();

        if (u.avatar) {
            const ext = u.avatar.startsWith('a_') ? 'gif' : 'png';
            const url = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${ext}?size=128`;
            if (elAvatar.getAttribute('src') !== url) {
                elAvatar.onload  = () => elAvatar.classList.add('loaded');
                elAvatar.onerror = () => elAvatar.classList.remove('loaded');
                elAvatar.src = url;
            }
        }
    }

    fetch('https://api.lanyard.rest/v1/users/963496666571350037')
        .then(r => r.json())
        .then(j => { if (j.success) render(j.data); })
        .catch(() => {});

    function connect() {
        const ws = new WebSocket('wss://api.lanyard.rest/socket');
        let heartbeat;

        ws.onmessage = e => {
            const { op, d } = JSON.parse(e.data);

            if (op === 1) {
                ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: '963496666571350037' } }));
                heartbeat = setInterval(
                    () => ws.send(JSON.stringify({ op: 3 })),
                    d.heartbeat_interval
                );
            } else if (op === 0) {
                render(d);
            }
        };

        ws.onclose = () => {
            clearInterval(heartbeat);
            setTimeout(connect, 5000);
        };
    }
    connect();
})();
