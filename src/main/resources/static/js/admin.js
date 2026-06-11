const DIAS = ['LUNES','MARTES','MIERCOLES','JUEVES','VIERNES'];
const HORAS = [8,9,10,11,12,13,14];

let user = null;
let actividades = [];
let editandoId = null;
let eliminarId = null;

document.addEventListener('DOMContentLoaded', () => {
    user = requireAuth('ADMIN');
    if (!user) return;
    document.getElementById('navNombre').textContent = user.nombre;
    document.getElementById('tituloCasa').textContent = user.casaSocialNombre || 'Mi Casa Social';
    cargarActividades();
});

async function cargarActividades() {
    const url = user.rol === 'SUPERADMIN'
        ? `${API}/admin/actividades?casaId=${user.casaSocialId || ''}`
        : `${API}/admin/actividades`;
    try {
        const res = await fetch(url, { headers: authHeaders() });
        actividades = await res.json();
        renderCronogramaAdmin();
        renderTablaAdmin();
    } catch (e) { console.error(e); }
}

function renderCronogramaAdmin() {
    const wrap = document.getElementById('cronogramaAdmin');
    let html = `<div class="cronograma-grid">
        <div class="crono-header">Hora</div>
        ${DIAS.map(d => `<div class="crono-header">${labelDia(d)}</div>`).join('')}`;

    HORAS.forEach(hora => {
        html += `<div class="crono-hora">${String(hora).padStart(2,'0')}:00</div>`;
        DIAS.forEach(dia => {
            const act = actividades.find(a => a.dia === dia && a.horaInicio === hora && a.activa !== false);
            if (act) {
                html += `<div class="crono-celda ocupada" onclick="abrirModalActividad(${act.id})">
                    <div class="crono-actividad-nombre">${act.nombre}</div>
                    <div class="crono-actividad-resp">${act.responsable || ''}</div>
                </div>`;
            } else {
                html += `<div class="crono-celda" onclick="abrirModalRapido('${dia}',${hora})" title="Agregar actividad" style="cursor:pointer;"></div>`;
            }
        });
    });

    html += `</div><p style="font-size:0.75rem;color:var(--gris-texto);margin-top:8px;">Hacé clic en una celda vacía para agregar, o en una actividad para editarla.</p>`;
    wrap.innerHTML = html;
}

function renderTablaAdmin() {
    const tbody = document.getElementById('tablaActividades');
    if (actividades.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty">No hay actividades cargadas aún.</td></tr>';
        return;
    }
    tbody.innerHTML = actividades.map(a => `
        <tr>
            <td><strong>${a.nombre}</strong>${a.descripcion ? `<br><small style="color:var(--gris-texto)">${a.descripcion}</small>` : ''}</td>
            <td>${a.responsable || '-'}</td>
            <td><span class="badge-dia">${labelDia(a.dia)}</span></td>
            <td>${formatHora(a.horaInicio)} – ${formatHora(a.horaFin)}</td>
            <td><span class="${a.activa !== false ? 'badge-activa' : 'badge-inactiva'}">${a.activa !== false ? 'Activa' : 'Inactiva'}</span></td>
            <td class="acciones">
                <button class="btn btn-warning btn-sm" onclick="abrirModalActividad(${a.id})">Editar</button>
                <button class="btn btn-sm ${a.activa !== false ? 'btn-secondary' : 'btn-primary'}" onclick="toggleActividad(${a.id}, ${a.activa !== false})">${a.activa !== false ? '⏸ Desactivar' : '▶ Activar'}</button>
                <button class="btn btn-danger btn-sm" onclick="abrirEliminar(${a.id}, '${a.nombre.replace(/'/g,"\\'")}')">Eliminar</button>
            </td>
        </tr>`).join('');
}

function abrirModalRapido(dia, hora) {
    abrirModalActividad(null);
    document.getElementById('m-dia').value = dia;
    document.getElementById('m-horaInicio').value = hora;
    document.getElementById('m-horaFin').value = hora + 1;
}

function abrirModalActividad(id) {
    editandoId = id || null;
    limpiarModal();
    if (id) {
        const a = actividades.find(x => x.id == id);
        if (a) {
            document.getElementById('tituloModal').textContent = 'Editar Actividad';
            document.getElementById('m-nombre').value = a.nombre || '';
            document.getElementById('m-descripcion').value = a.descripcion || '';
            document.getElementById('m-responsable').value = a.responsable || '';
            document.getElementById('m-dia').value = a.dia;
            document.getElementById('m-horaInicio').value = a.horaInicio;
            document.getElementById('m-horaFin').value = a.horaFin;
        }
    } else {
        document.getElementById('tituloModal').textContent = 'Nueva Actividad';
    }
    document.getElementById('modalActividad').classList.add('active');
}

function limpiarModal() {
    ['m-nombre','m-descripcion','m-responsable'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('m-dia').value = 'LUNES';
    document.getElementById('m-horaInicio').value = '8';
    document.getElementById('m-horaFin').value = '9';
    document.getElementById('mensajeModal').className = 'mensaje';
}

function cerrarModalActividad() {
    document.getElementById('modalActividad').classList.remove('active');
    editandoId = null;
}

async function guardarActividad() {
    const nombre = document.getElementById('m-nombre').value.trim();
    const msgEl = document.getElementById('mensajeModal');
    if (!nombre) { showMsg(msgEl, 'El nombre es obligatorio', 'error'); return; }

    const body = {
        casaSocialId: user.casaSocialId,
        nombre,
        descripcion: document.getElementById('m-descripcion').value.trim(),
        responsable: document.getElementById('m-responsable').value.trim(),
        dia: document.getElementById('m-dia').value,
        horaInicio: parseInt(document.getElementById('m-horaInicio').value),
        horaFin: parseInt(document.getElementById('m-horaFin').value)
    };

    try {
        const url = editandoId ? `${API}/admin/actividades/${editandoId}` : `${API}/admin/actividades`;
        const method = editandoId ? 'PUT' : 'POST';
        const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
        const data = await res.json();
        if (!res.ok) { showMsg(msgEl, data.error || 'Error al guardar', 'error'); return; }
        cerrarModalActividad();
        cargarActividades();
        showMsg(document.getElementById('mensajeAdmin'), editandoId ? 'Actividad actualizada' : 'Actividad creada', 'ok');
    } catch (e) {
        showMsg(msgEl, 'Error de conexión', 'error');
    }
}

async function toggleActividad(id, estabaActiva) {
    try {
        await fetch(`${API}/admin/actividades/${id}/toggle`, { method: 'PATCH', headers: authHeaders() });
        cargarActividades();
        showMsg(document.getElementById('mensajeAdmin'), estabaActiva ? '⏸ Servicio desactivado (no visible al público)' : '▶ Servicio activado (visible al público)', estabaActiva ? 'error' : 'ok');
    } catch (e) { console.error(e); }
}

function abrirEliminar(id, nombre) {
    eliminarId = id;
    document.getElementById('textoEliminar').textContent = `¿Eliminás la actividad "${nombre}"? Esta acción no se puede deshacer.`;
    document.getElementById('modalEliminar').classList.add('active');
}

function cerrarModalEliminar() {
    eliminarId = null;
    document.getElementById('modalEliminar').classList.remove('active');
}

async function confirmarEliminar() {
    if (!eliminarId) return;
    try {
        await fetch(`${API}/admin/actividades/${eliminarId}`, { method: 'DELETE', headers: authHeaders() });
        cerrarModalEliminar();
        cargarActividades();
        showMsg(document.getElementById('mensajeAdmin'), 'Actividad eliminada', 'ok');
    } catch (e) { console.error(e); }
}