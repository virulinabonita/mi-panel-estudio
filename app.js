// Cargar datos guardados o iniciar desde cero
let datos = JSON.parse(localStorage.getItem('panelEstudio')) || {
    materias: [
        { id: 1, nombre: 'Materia de ejemplo 1', segundos: 0 }
    ],
    tareas: [],
    videoId: ''
};

// Asegurar compatibilidad con lo que ya habías guardado en el paso 3
if (!datos.tareas) datos.tareas = [];
if (!datos.videoId) datos.videoId = '';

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
        div.style.cssText = 'display: flex; justify-content: space-between; align-items: center; background: #f7e9e3; padding: 10px 14px; border-radius: 10px;';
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
actualizarPantalla();
mostrarVideo();