let datos = JSON.parse(localStorage.getItem('panelEstudio')) || {
    materias: [
        { id: 1, nombre: 'Materia de ejemplo 1', segundos: 0 }
    ],
    tareas: [],
    videoId: '',
    estilo: {
        fondo: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
        colorAcento: '#3d2c2e',
        opacidad: '0.82'
    }
};

if (!datos.tareas) datos.tareas = [];
if (!datos.videoId) datos.videoId = '';
if (!datos.estilo) {
    datos.estilo = {
        fondo: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
        colorAcento: '#3d2c2e',
        opacidad: '0.82'
    };
}

let materiaActivaId = null;
let intervalo = null;

function formatearTiempo(segundosTotales) {
    const hrs = Math.floor(segundosTotales / 3600);
    const mins = Math.floor((segundosTotales % 3600) / 60);
    const secs = segundosTotales % 60;
    return [hrs, mins, secs].map(v => v < 10 ? "0" + v : v).join(":");
}

function guardarDatos() {
    localStorage.setItem('panelEstudio', JSON.stringify(datos));
}

// --- PERSONALIZACIÓN VISUAL ---
function aplicarEstiloGuardado() {
    document.body.style.background = datos.estilo.fondo;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundAttachment = 'fixed';
    document.documentElement.style.setProperty('--color-acento', datos.estilo.colorAcento);
    document.documentElement.style.setProperty('--opacidad-tarjeta', datos.estilo.opacidad);

    document.getElementById('input-color').value = datos.estilo.colorAcento;
    document.getElementById('input-opacidad').value = datos.estilo.opacidad;
}

function abrirPersonalizar() {
    document.getElementById('modal-personalizar').style.display = 'flex';
}

function cerrarPersonalizar() {
    document.getElementById('modal-personalizar').style.display = 'none';
}

function aplicarPreset(tipo) {
    if (tipo === 'cafe') {
        datos.estilo.fondo = 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)';
        datos.estilo.colorAcento = '#3d2c2e';
    } else if (tipo === 'rosa') {
        datos.estilo.fondo = 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)';
        datos.estilo.colorAcento = '#592e4c';
    } else if (tipo === 'matcha') {
        datos.estilo.fondo = 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)';
        datos.estilo.colorAcento = '#274736';
    }
    guardarDatos();
    aplicarEstiloGuardado();
}

function cambiarFondoImagen() {
    const url = document.getElementById('input-fondo').value.trim();
    if (!url) return;
    datos.estilo.fondo = `url('${url}')`;
    document.getElementById('input-fondo').value = '';
    guardarDatos();
    aplicarEstiloGuardado();
}

function cambiarColorAcento(color) {
    datos.estilo.colorAcento = color;
    guardarDatos();
    aplicarEstiloGuardado();
}

function cambiarOpacidad(valor) {
    datos.estilo.opacidad = valor;
    guardarDatos();
    aplicarEstiloGuardado();
}

// --- MATERIAS Y CRONÓMETRO ---
function actualizarPantalla() {
    const lista = document.getElementById('lista-materias');
    lista.innerHTML = '';
    let segundosTotales = 0;

    datos.materias.forEach(mat => {
        segundosTotales += mat.segundos;
        const estaCorriendo = (mat.id === materiaActivaId);

        const div = document.createElement('div');
        div.className = 'subject-item';
        div.innerHTML = `
            <div>
                <strong>${mat.nombre}</strong>
                <p style="font-size: 0.85rem; margin-top: 3px;">${formatearTiempo(mat.segundos)}</p>
            </div>
            <div style="display: flex; gap: 8px;">
                <button class="play-btn" onclick="toggleTimer(${mat.id})">
                    ${estaCorriendo ? '⏸' : '▶'}
                </button>
                <button class="play-btn" onclick="borrarMateria(${mat.id})" title="Eliminar" style="color: #b55d5d;">✕</button>
            </div>
        `;
        lista.appendChild(div);
    });

    document.getElementById('total-time').textContent = formatearTiempo(segundosTotales);
    const matActiva = datos.materias.find(m => m.id === materiaActivaId);
    document.getElementById('status-text').textContent = matActiva 
        ? `Estudiando: ${matActiva.nombre}` 
        : 'En descanso';

    dibujarTareas();
}

function toggleTimer(id) {
    if (materiaActivaId === id) {
        clearInterval(intervalo);
        materiaActivaId = null;
    } else {
        clearInterval(intervalo);
        materiaActivaId = id;
        intervalo = setInterval(() => {
            const mat = datos.materias.find(m => m.id === id);
            if (mat) {
                mat.segundos++;
                guardarDatos();
                actualizarPantalla();
            }
        }, 1000);
    }
    actualizarPantalla();
}

function agregarMateria() {
    const input = document.getElementById('nueva-materia');
    const nombre = input.value.trim();
    if (!nombre) return;

    datos.materias.push({ id: Date.now(), nombre: nombre, segundos: 0 });
    input.value = '';
    guardarDatos();
    actualizarPantalla();
}

function borrarMateria(id) {
    if (materiaActivaId === id) {
        clearInterval(intervalo);
        materiaActivaId = null;
    }
    datos.materias = datos.materias.filter(m => m.id !== id);
    guardarDatos();
    actualizarPantalla();
}

// --- TAREAS ---
function dibujarTareas() {
    const lista = document.getElementById('lista-tareas');
    lista.innerHTML = '';

    datos.tareas.forEach(tarea => {
        const div = document.createElement('div');
        div.style.cssText = 'display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.7); padding: 10px 14px; border-radius: 12px;';
        div.innerHTML = `
            <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; flex: 1;">
                <input type="checkbox" ${tarea.hecha ? 'checked' : ''} onchange="toggleTarea(${tarea.id})">
                <span style="${tarea.hecha ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${tarea.texto}</span>
            </label>
            <button onclick="borrarTarea(${tarea.id})" style="background: none; border: none; color: #b55d5d; cursor: pointer; font-weight: bold;">✕</button>
        `;
        lista.appendChild(div);
    });
}

function agregarTarea() {
    const input = document.getElementById('nueva-tarea');
    const texto = input.value.trim();
    if (!texto) return;

    datos.tareas.push({ id: Date.now(), texto: texto, hecha: false });
    input.value = '';
    guardarDatos();
    dibujarTareas();
}

function toggleTarea(id) {
    const tarea = datos.tareas.find(t => t.id === id);
    if (tarea) {
        tarea.hecha = !tarea.hecha;
        guardarDatos();
        dibujarTareas();
    }
}

function borrarTarea(id) {
    datos.tareas = datos.tareas.filter(t => t.id !== id);
    guardarDatos();
    dibujarTareas();
}

// --- YOUTUBE ---
function extraerIdYoutube(url) {
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regExp);
    return match ? match[1] : null;
}

function cargarYoutube() {
    const input = document.getElementById('link-youtube');
    const id = extraerIdYoutube(input.value.trim());
    if (!id) {
        alert('Por favor pega un enlace válido de YouTube');
        return;
    }
    datos.videoId = id;
    input.value = '';
    guardarDatos();
    mostrarVideo();
}

function mostrarVideo() {
    const contenedor = document.getElementById('contenedor-video');
    if (datos.videoId) {
        contenedor.innerHTML = `
            <iframe width="100%" height="200" style="border-radius: 12px; border: none;"
                src="https://www.youtube-nocookie.com/embed/${datos.videoId}" 
                referrerpolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen>
            </iframe>`;
    }
}

// Iniciar todo al cargar
aplicarEstiloGuardado();
actualizarPantalla();
mostrarVideo();
