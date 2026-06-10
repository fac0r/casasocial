let user = null;
let casas = [];
let usuarios = [];
let editandoCasaId = null;
let editandoUsuarioId = null;

document.addEventListener('DOMContentLoaded', () => {
    user = requireAuth('SUPERADMIN');
    if (!user) return;
    document.getElementById('navNombre').textContent = user.nombre;
    cargarCasas();
    cargarUsuarios();
});

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');
    const tabs = document.querySelectorAll('.tab');
    const idx = tab === 'casas' ? 0 : 1;
    tabs[idx].classList.add('active');
}

// ===== CASAS SOCIALES =====
async function cargarCasas() {
    const res = await fetch(`${API}/superadmin/casas`, { headers: authHeaders() });
    casas = await res.json();
    renderCasas();
    poblarSelectCasas();
}

function renderCasas() {
    const tbody = document.getElementById('tablaCasas');
    if (!casas.length) { tbody.innerHTML = '<tr><td colspan="6" class="empty">No hay casas sociales.</td></tr>'; return; }
    tbody.innerHTML = casas.map(c => `
        <tr>
            <td><strong>${c.nombre}</strong></td>
            <td>${c.barrio || '-'}</td>
            <td>${c.localidad || '-'}</td>
            <td>${c.direccion || '-'}</td>
            <td><span class="${c.activa ? 'badge-activa' : 'badge-inactiva'}">${c.activa ? 'Activa' : 'Inactiva'}</span></td>
            <td class="acciones">
                <button class="btn btn-warning btn-sm" onclick="abrirModalCasa(${c.id})">Editar</button>
                <button class="btn btn-secondary btn-sm" onclick="toggleCasa(${c.id})">${c.activa ? 'Desactivar' : 'Activar'}</button>
            </td>
        </tr>`).join('');
}

function poblarSelectCasas() {
    const sel = document.getElementById('u-casaSocialId');
    sel.innerHTML = '<option value="">Sin asignar</option>';
    casas.forEach(c => {
        const o = document.createElement('option');
        o.value = c.id; o.textContent = c.nombre;
        sel.appendChild(o);
    });
}

function abrirModalCasa(id) {
    editandoCasaId = id || null;
    limpiarCampos(['c-nombre','c-direccion','c-barrio','c-localidad','c-telefono','c-email']);
    document.getElementById('mensajeCasaModal').className = 'mensaje';
    if (id) {
        const c = casas.find(x => x.id === id);
        if (c) {
            document.getElementById('tituloCasaModal').textContent = 'Editar Casa Social';
            document.getElementById('c-nombre').value = c.nombre || '';
            document.getElementById('c-direccion').value = c.direccion || '';
            document.getElementById('c-barrio').value = c.barrio || '';
            document.getElementById('c-localidad').value = c.localidad || '';
            document.getElementById('c-telefono').value = c.telefono || '';
            document.getElementById('c-email').value = c.email || '';
        }
    } else {
        document.getElementById('tituloCasaModal').textContent = 'Nueva Casa Social';
    }
    document.getElementById('modalCasa').classList.add('active');
}

function cerrarModalCasa() {
    document.getElementById('modalCasa').classList.remove('active');
    editandoCasaId = null;
}

async function guardarCasa() {
    const nombre = document.getElementById('c-nombre').value.trim();
    const msgEl = document.getElementById('mensajeCasaModal');
    if (!nombre) { showMsg(msgEl, 'El nombre es obligatorio', 'error'); return; }

    const body = {
        nombre,
        direccion: document.getElementById('c-direccion').value.trim(),
        barrio: document.getElementById('c-barrio').value.trim(),
        localidad: document.getElementById('c-localidad').value.trim(),
        telefono: document.getElementById('c-telefono').value.trim(),
        email: document.getElementById('c-email').value.trim()
    };

    try {
        const url = editandoCasaId ? `${API}/superadmin/casas/${editandoCasaId}` : `${API}/superadmin/casas`;
        const method = editandoCasaId ? 'PUT' : 'POST';
        const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
        const data = await res.json();
        if (!res.ok) { showMsg(msgEl, data.error || 'Error', 'error'); return; }
        cerrarModalCasa();
        cargarCasas();
        showMsg(document.getElementById('mensajeSA'), 'Casa social guardada', 'ok');
    } catch (e) { showMsg(msgEl, 'Error de conexión', 'error'); }
}

async function toggleCasa(id) {
    await fetch(`${API}/superadmin/casas/${id}/toggle`, { method: 'PATCH', headers: authHeaders() });
    cargarCasas();
}

// ===== USUARIOS =====
async function cargarUsuarios() {
    const res = await fetch(`${API}/superadmin/usuarios`, { headers: authHeaders() });
    usuarios = await res.json();
    renderUsuarios();
}

function renderUsuarios() {
    const tbody = document.getElementById('tablaUsuarios');
    if (!usuarios.length) { tbody.innerHTML = '<tr><td colspan="5" class="empty">No hay administradores.</td></tr>'; return; }
    tbody.innerHTML = usuarios.map(u => `
        <tr>
            <td><strong>${u.nombre}</strong></td>
            <td><code style="background:var(--gris-fondo);padding:2px 7px;border-radius:3px;font-size:0.82rem;">${u.username}</code></td>
            <td>${u.casaSocialNombre || '<span style="color:var(--gris-texto)">Sin asignar</span>'}</td>
            <td><span class="${u.activo ? 'badge-activa' : 'badge-inactiva'}">${u.activo ? 'Activo' : 'Inactivo'}</span></td>
            <td class="acciones">
                <button class="btn btn-warning btn-sm" onclick="abrirModalUsuario(${u.id})">Editar</button>
                <button class="btn btn-secondary btn-sm" onclick="toggleUsuario(${u.id})">${u.activo ? 'Desactivar' : 'Activar'}</button>
            </td>
        </tr>`).join('');
}

function abrirModalUsuario(id) {
    editandoUsuarioId = id || null;
    limpiarCampos(['u-nombre','u-username','u-password']);
    document.getElementById('u-casaSocialId').value = '';
    document.getElementById('mensajeUsuarioModal').className = 'mensaje';
    if (id) {
        const u = usuarios.find(x => x.id === id);
        if (u) {
            document.getElementById('tituloUsuarioModal').textContent = 'Editar Administrador';
            document.getElementById('u-nombre').value = u.nombre || '';
            document.getElementById('u-username').value = u.username || '';
            document.getElementById('u-username').disabled = true;
            if (u.casaSocialId) document.getElementById('u-casaSocialId').value = u.casaSocialId;
        }
    } else {
        document.getElementById('tituloUsuarioModal').textContent = 'Nuevo Administrador';
        document.getElementById('u-username').disabled = false;
    }
    document.getElementById('modalUsuario').classList.add('active');
}

function cerrarModalUsuario() {
    document.getElementById('modalUsuario').classList.remove('active');
    document.getElementById('u-username').disabled = false;
    editandoUsuarioId = null;
}

async function guardarUsuario() {
    const nombre = document.getElementById('u-nombre').value.trim();
    const username = document.getElementById('u-username').value.trim();
    const password = document.getElementById('u-password').value;
    const casaSocialId = document.getElementById('u-casaSocialId').value || null;
    const msgEl = document.getElementById('mensajeUsuarioModal');

    if (!nombre || (!editandoUsuarioId && (!username || !password))) {
        showMsg(msgEl, 'Completá los campos obligatorios', 'error'); return;
    }

    const body = { nombre, username, password: password || null, casaSocialId: casaSocialId ? parseInt(casaSocialId) : null };

    try {
        const url = editandoUsuarioId ? `${API}/superadmin/usuarios/${editandoUsuarioId}` : `${API}/superadmin/usuarios`;
        const method = editandoUsuarioId ? 'PUT' : 'POST';
        const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
        const data = await res.json();
        if (!res.ok) { showMsg(msgEl, data.error || 'Error', 'error'); return; }
        cerrarModalUsuario();
        cargarUsuarios();
        showMsg(document.getElementById('mensajeSA'), 'Administrador guardado', 'ok');
    } catch (e) { showMsg(msgEl, 'Error de conexión', 'error'); }
}

async function toggleUsuario(id) {
    await fetch(`${API}/superadmin/usuarios/${id}/toggle`, { method: 'PATCH', headers: authHeaders() });
    cargarUsuarios();
}

function limpiarCampos(ids) {
    ids.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
}
