const API_PUB = '/casasocial/api/publico';
let todasActividades = [];
let todasCasas = [];
let vistaActual = 'cronograma';

document.addEventListener('DOMContentLoaded', () => {
    cargarDatos();
    document.getElementById('filtroActividad').addEventListener('input', aplicarFiltros);
    document.getElementById('filtroCasa').addEventListener('change', aplicarFiltros);
    document.getElementById('filtroDia').addEventListener('change', aplicarFiltros);
    document.getElementById('filtroBarrio').addEventListener('change', aplicarFiltros);
});

async function cargarDatos() {
    try {
        const [casasRes, actRes] = await Promise.all([
            fetch(`${API_PUB}/casas`),
            fetch(`${API_PUB}/actividades`)
        ]);
        todasCasas = await casasRes.json();
        todasActividades = await actRes.json();

        poblarFiltros();
        actualizarStats();
        renderVista(todasActividades);
    } catch (e) {
        console.error('Error cargando datos:', e);
    }
}

function poblarFiltros() {
    const selCasa = document.getElementById('filtroCasa');
    todasCasas.forEach(c => {
        const o = document.createElement('option');
        o.value = c.id; o.textContent = c.nombre;
        selCasa.appendChild(o);
    });

    const barrios = [...new Set(todasCasas.map(c => c.barrio).filter(Boolean))].sort();
    const selBarrio = document.getElementById('filtroBarrio');
    barrios.forEach(b => {
        const o = document.createElement('option');
        o.value = b; o.textContent = b;
        selBarrio.appendChild(o);
    });
}

function actualizarStats(data) {
    const act = data || todasActividades;
    document.getElementById('statCasas').textContent = todasCasas.length;
    document.getElementById('statActividades').textContent = act.length;
    const barrios = new Set(todasCasas.map(c => c.barrio).filter(Boolean));
    document.getElementById('statBarrios').textContent = barrios.size;
}

function aplicarFiltros() {
    const casaId = document.getElementById('filtroCasa').value;
    const dia = document.getElementById('filtroDia').value;
    const barrio = document.getElementById('filtroBarrio').value;
    const nombre = document.getElementById('filtroActividad').value.toLowerCase().trim();

    const filtradas = todasActividades.filter(a => {
        return (!casaId  || a.casaSocialId == casaId) &&
               (!dia     || a.dia === dia) &&
               (!barrio  || a.casaSocialBarrio === barrio) &&
               (!nombre  || a.nombre.toLowerCase().includes(nombre));
    });

    document.getElementById('totalResultados').textContent = `${filtradas.length} actividades`;
    renderVista(filtradas);
}

function limpiarFiltros() {
    ['filtroCasa','filtroDia','filtroBarrio'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('filtroActividad').value = '';
    document.getElementById('totalResultados').textContent = '';
    renderVista(todasActividades);
}

function toggleVista(v) {
    vistaActual = v;
    const actividades = filtrarActuales();
    renderVista(actividades);
}

function filtrarActuales() {
    const casaId = document.getElementById('filtroCasa').value;
    const dia = document.getElementById('filtroDia').value;
    const barrio = document.getElementById('filtroBarrio').value;
    const nombre = document.getElementById('filtroActividad').value.toLowerCase().trim();
    return todasActividades.filter(a =>
        (!casaId  || a.casaSocialId == casaId) &&
        (!dia     || a.dia === dia) &&
        (!barrio  || a.casaSocialBarrio === barrio) &&
        (!nombre  || a.nombre.toLowerCase().includes(nombre))
    );
}

function renderVista(data) {
    document.getElementById('btnCronograma').className = `btn btn-sm ${vistaActual==='cronograma' ? 'btn-primary' : 'btn-secondary'}`;
    document.getElementById('btnLista').className = `btn btn-sm ${vistaActual==='lista' ? 'btn-primary' : 'btn-secondary'}`;

    if (vistaActual === 'cronograma') {
        document.getElementById('vistaCronograma').style.display = '';
        document.getElementById('vistaLista').style.display = 'none';
        renderCronograma(data);
    } else {
        document.getElementById('vistaCronograma').style.display = 'none';
        document.getElementById('vistaLista').style.display = '';
        renderLista(data);
    }
}

const DIAS = ['LUNES','MARTES','MIERCOLES','JUEVES','VIERNES'];
const HORAS = [8,9,10,11,12,13,14];

function renderCronograma(data) {
    const wrap = document.getElementById('vistaCronograma');
    if (data.length === 0) { wrap.innerHTML = '<div class="empty">No hay actividades para los filtros seleccionados.</div>'; return; }

    // Agrupar por casa social
    const porCasa = {};
    data.forEach(a => {
        if (!porCasa[a.casaSocialId]) porCasa[a.casaSocialId] = { nombre: a.casaSocialNombre, barrio: a.casaSocialBarrio, acts: [] };
        porCasa[a.casaSocialId].acts.push(a);
    });

    let html = '';
    for (const casaId in porCasa) {
        const casa = porCasa[casaId];
        html += `<div style="margin-bottom:28px;">
            <div style="font-weight:700;font-size:0.95rem;color:var(--verde-oscuro);margin-bottom:8px;padding-bottom:5px;border-bottom:1px solid var(--verde-borde);">
                🏛️ ${casa.nombre} <span style="font-weight:400;color:var(--gris-texto);font-size:0.82rem;"> — ${casa.barrio || ''}</span>
            </div>
            <div class="cronograma-grid">
                <div class="crono-header">Hora</div>
                ${DIAS.map(d => `<div class="crono-header">${labelDia(d)}</div>`).join('')}`;

        HORAS.forEach(hora => {
            html += `<div class="crono-hora">${String(hora).padStart(2,'0')}:00</div>`;
            DIAS.forEach(dia => {
                const act = casa.acts.find(a => a.dia === dia && a.horaInicio === hora);
                if (act) {
                    html += `<div class="crono-celda ocupada" onclick="verDetalle(${JSON.stringify(act).replace(/"/g,'&quot;')})">
                        <div class="crono-actividad-nombre">${act.nombre}</div>
                        <div class="crono-actividad-resp">${act.responsable || ''}</div>
                    </div>`;
                } else {
                    html += `<div class="crono-celda"></div>`;
                }
            });
        });

        html += `</div></div>`;
    }
    wrap.innerHTML = html;
}

function renderLista(data) {
    const wrap = document.getElementById('vistaLista');
    if (data.length === 0) { wrap.innerHTML = '<div class="empty">No hay actividades para los filtros seleccionados.</div>'; return; }

    wrap.innerHTML = `<div class="tabla-wrap"><table>
        <thead><tr><th>Actividad</th><th>Casa Social</th><th>Barrio</th><th>Día</th><th>Horario</th><th>Responsable</th></tr></thead>
        <tbody>${data.map(a => `
            <tr style="cursor:pointer;" onclick="verDetalle(${JSON.stringify(a).replace(/"/g,'&quot;')})">
                <td><strong>${a.nombre}</strong></td>
                <td>${a.casaSocialNombre}</td>
                <td>${a.casaSocialBarrio || '-'}</td>
                <td><span class="badge-dia">${labelDia(a.dia)}</span></td>
                <td>${formatHora(a.horaInicio)} – ${formatHora(a.horaFin)}</td>
                <td>${a.responsable || '-'}</td>
            </tr>`).join('')}
        </tbody></table></div>`;
}

function verDetalle(act) {
    document.getElementById('md-nombre').textContent = act.nombre;
    document.getElementById('md-descripcion').textContent = act.descripcion || '';
    document.getElementById('md-casa').textContent = act.casaSocialNombre;
    document.getElementById('md-barrio').textContent = act.casaSocialBarrio || '-';
    document.getElementById('md-dia').textContent = labelDia(act.dia);
    document.getElementById('md-horario').textContent = `${formatHora(act.horaInicio)} – ${formatHora(act.horaFin)}`;
    document.getElementById('md-responsable').textContent = act.responsable || '-';
    document.getElementById('modalDetalle').classList.add('active');
}

function cerrarModal() {
    document.getElementById('modalDetalle').classList.remove('active');
}
const LABELS_DIA = { LUNES:'Lunes', MARTES:'Martes', MIERCOLES:'Miércoles', JUEVES:'Jueves', VIERNES:'Viernes' };
function labelDia(d) { return LABELS_DIA[d] || d; }
function formatHora(h) { return `${String(h).padStart(2,'0')}:00`; }
