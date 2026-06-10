const API = '/casasocial/api';

function getToken() { return sessionStorage.getItem('token'); }
function getUser()  { return JSON.parse(sessionStorage.getItem('user') || 'null'); }

function authHeaders() {
    return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() };
}

function logout() {
    sessionStorage.clear();
    window.location.href = 'login.html';
}

async function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const msg = document.getElementById('mensajeLogin');

    if (!username || !password) { showMsg(msg, 'Completá usuario y contraseña', 'error'); return; }

    try {
        const res = await fetch(`${API}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (!res.ok) { showMsg(msg, data.error || 'Error al ingresar', 'error'); return; }

        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('user', JSON.stringify(data));

        if (data.rol === 'SUPERADMIN') window.location.href = 'superadmin.html';
        else window.location.href = 'admin.html';

    } catch (e) {
        showMsg(msg, 'Error de conexión', 'error');
    }
}

function requireAuth(rol) {
    const user = getUser();
    if (!user || !getToken()) { window.location.href = 'login.html'; return null; }
    if (rol && user.rol !== rol && user.rol !== 'SUPERADMIN') {
        window.location.href = 'index.html'; return null;
    }
    return user;
}

function showMsg(el, texto, tipo) {
    if (!el) return;
    el.textContent = texto;
    el.className = `mensaje ${tipo}`;
    setTimeout(() => { el.className = 'mensaje'; }, 4000);
}

function formatHora(h) { return `${String(h).padStart(2,'0')}:00`; }

function labelDia(d) {
    const m = { LUNES:'Lunes', MARTES:'Martes', MIERCOLES:'Miércoles', JUEVES:'Jueves', VIERNES:'Viernes' };
    return m[d] || d;
}