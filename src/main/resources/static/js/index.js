function formatHora(h) { return String(h).padStart(2,"0") + ":00"; }
function labelDia(d) {
    const m = { LUNES:"Lunes", MARTES:"Martes", MIERCOLES:"Miércoles", JUEVES:"Jueves", VIERNES:"Viernes" };
    return m[d] || d;
}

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

function hayFiltroActivo() {
    return document.getElementById('filtroCasa').value ||
           document.getElementById('filtroDia').value ||
           document.getElementById('filtroBarrio').value ||
           document.getElementById('filtroActividad').value.trim();
}


function aplicarFiltros() {
    const casaId  = document.getElementById('filtroCasa').value;
    const dia     = document.getElementById('filtroDia').value;
    const barrio  = document.getElementById('filtroBarrio').value;
    const nombre  = document.getElementById('filtroActividad').value.toLowerCase().trim();

    const filtradas = todasActividades.filter(a =>
        (!casaId || a.casaSocialId == casaId) &&
        (!dia    || a.dia === dia) &&
        (!barrio || a.casaSocialBarrio === barrio) &&
        (!nombre || a.nombre.toLowerCase().includes(nombre))
    );

    document.getElementById('totalResultados').textContent =
        filtradas.length > 0 ? `${filtradas.length} actividades` : '';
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
    aplicarFiltros();
}

function renderVista(data) {
    const btnC = document.getElementById('btnCronograma');
    const btnL = document.getElementById('btnLista');
    btnC.className = `btn btn-sm ${vistaActual === 'cronograma' ? 'btn-primary' : 'btn-secondary'}`;
    btnL.className = `btn btn-sm ${vistaActual === 'lista'      ? 'btn-primary' : 'btn-secondary'}`;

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

const TODOS_DIAS = ['LUNES','MARTES','MIERCOLES','JUEVES','VIERNES'];
const HORAS = [8,9,10,11,12,13,14];

function renderCronograma(data) {
    const wrap = document.getElementById('vistaCronograma');

    if (data.length === 0) {
        wrap.innerHTML = '<div class="empty">No hay actividades para los filtros seleccionados.</div>';
        return;
    }

    // Determinar qué días mostrar: si hay filtro de día, solo ese; si no, todos los que tengan actividades
    const diaFiltrado = document.getElementById('filtroDia').value;
    let diasAMostrar;
    if (diaFiltrado) {
        diasAMostrar = [diaFiltrado];
    } else {
        diasAMostrar = TODOS_DIAS.filter(d => data.some(a => a.dia === d));
    }

    const cantDias = diasAMostrar.length;
    // En móvil con 1 día: columna hora angosta + columna día ancha
    // Con múltiples días: scroll horizontal con mínimo por columna
    const isMobile = window.innerWidth <= 768;
    let colHora, colDia;
    if (isMobile && cantDias === 1) {
        colHora = '60px';
        colDia  = '1fr';
    } else if (isMobile) {
        colHora = '46px';
        colDia  = '110px'; // scroll horizontal
    } else {
        colHora = '70px';
        colDia  = '1fr';
    }

    const gridCols = `${colHora} repeat(${cantDias}, ${colDia})`;
    const needsScroll = isMobile && cantDias > 1;

    // Agrupar por casa social
    const porCasa = {};
    data.forEach(a => {
        if (!porCasa[a.casaSocialId]) {
            porCasa[a.casaSocialId] = { nombre: a.casaSocialNombre, barrio: a.casaSocialBarrio, acts: [] };
        }
        porCasa[a.casaSocialId].acts.push(a);
    });

    let html = '';

    if (needsScroll) {
        html += `<p class="scroll-hint">← deslizá para ver todos los días →</p>`;
    }

    for (const casaId in porCasa) {
        const casa = porCasa[casaId];

        html += `<div style="margin-bottom:28px;">
            <div style="font-weight:700;font-size:0.95rem;color:var(--azul-oscuro);margin-bottom:8px;
                        padding-bottom:5px;border-bottom:1px solid var(--azul-borde);">
                🏛️ ${casa.nombre}
                <span style="font-weight:400;color:var(--gris-texto);font-size:0.82rem;"> — ${casa.barrio || ''}</span>
            </div>
            <div class="cronograma-outer">
                <div class="cronograma-grid" style="grid-template-columns:${gridCols}; ${needsScroll ? 'width:max-content;' : ''}">
                    <div class="crono-header">Hora</div>
                    ${diasAMostrar.map(d => `<div class="crono-header">${labelDia(d)}</div>`).join('')}`;

        HORAS.forEach(hora => {
            html += `<div class="crono-hora">${String(hora).padStart(2,'0')}:00</div>`;
            diasAMostrar.forEach(dia => {
                // Una celda puede tener solapamiento de horarios: filtramos todas las que empiezan en esta hora
                const acts = casa.acts.filter(a => a.dia === dia && a.horaInicio === hora);
                if (acts.length > 0) {
                    const contenido = acts.map(act => {
                        const actJson = JSON.stringify(act).replace(/"/g, '&quot;');
                        return `<div class="crono-actividad-item" onclick="verDetalle(${actJson})">
                            <div class="crono-actividad-nombre">${act.nombre}</div>
                            <div class="crono-actividad-resp">${act.responsable || ''}</div>
                        </div>`;
                    }).join('<div class="crono-separador"></div>');
                    html += `<div class="crono-celda ocupada">${contenido}</div>`;
                } else {
                    html += `<div class="crono-celda"></div>`;
                }
            });
        });

        html += `</div></div></div>`;
    }

    wrap.innerHTML = html;
}

function renderLista(data) {
    const wrap = document.getElementById('vistaLista');
    if (data.length === 0) {
        wrap.innerHTML = '<div class="empty">No hay actividades para los filtros seleccionados.</div>';
        return;
    }

    // Ordenar por día y hora
    const orden = { LUNES:1, MARTES:2, MIERCOLES:3, JUEVES:4, VIERNES:5 };
    const sorted = [...data].sort((a,b) =>
        (orden[a.dia] - orden[b.dia]) || (a.horaInicio - b.horaInicio)
    );

    wrap.innerHTML = `<div class="tabla-wrap"><table>
        <thead><tr>
            <th>Servicio</th><th>Casa Social</th><th>Barrio</th>
            <th>Día</th><th>Horario</th><th>Responsable</th>
        </tr></thead>
        <tbody>${sorted.map(a => `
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

// Re-renderizar cronograma si cambia el tamaño de ventana (rotación del celular)
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (vistaActual === 'cronograma') aplicarFiltros();
    }, 200);
});