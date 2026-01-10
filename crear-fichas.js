// ========================================
// CONSTANTES Y CONFIGURACIÓN
// ========================================
const STORAGE_KEY = 'fichas_plantas';

const CATEGORIAS = {
    'Suculentas': { color: '#4CAF50' },
    'Tropicales': { color: '#2196F3' },
    'Aromáticas': { color: '#9C27B0' },
    'Ornamentales': { color: '#E91E63' },
    'Cactáceas': { color: '#FF9800' },
    'Helechos': { color: '#1B5E20' }
};

// ========================================
// ESTADO DE LA APLICACIÓN
// ========================================
let fichasGuardadas = [];
let fichaEnEdicion = null;
let imagenBase64 = null;

// ========================================
// ELEMENTOS DEL DOM
// ========================================
const fichaForm = document.getElementById('fichaForm');
const categoriaSelect = document.getElementById('categoria');
const facilidadInput = document.getElementById('facilidad');
const facilidadValue = document.getElementById('facilidadValue');
const imagenInput = document.getElementById('imagen');
const imagenPreview = document.getElementById('imagenPreview');
const floracionTiene = document.getElementById('floracionTiene');
const floracionTemporadaGroup = document.getElementById('floracionTemporadaGroup');
const camposEspecificos = document.getElementById('camposEspecificos');
const camposEspecificosContent = document.getElementById('camposEspecificosContent');
const previewContainer = document.getElementById('previewContainer');
const btnPreview = document.getElementById('btnPreview');
const btnDescargar = document.getElementById('btnDescargar');
const btnVerFichas = document.getElementById('btnVerFichas');
const btnLimpiarTodo = document.getElementById('btnLimpiarTodo');
const totalFichas = document.getElementById('totalFichas');
const totalCategorias = document.getElementById('totalCategorias');
const fichasGuardadasSection = document.getElementById('fichasGuardadas');
const listaFichas = document.getElementById('listaFichas');
const confirmModal = document.getElementById('confirmModal');
const confirmTitle = document.getElementById('confirmTitle');
const confirmMessage = document.getElementById('confirmMessage');
const btnConfirm = document.getElementById('btnConfirm');
const btnCancelConfirm = document.getElementById('btnCancelConfirm');

// ========================================
// INICIALIZACIÓN
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    cargarFichasDesdeLocalStorage();
    inicializarEventos();
    actualizarEstadisticas();
});

// ========================================
// GESTIÓN DE LOCALSTORAGE
// ========================================

/**
 * Carga fichas desde LocalStorage
 */
function cargarFichasDesdeLocalStorage() {
    try {
        const fichasJSON = localStorage.getItem(STORAGE_KEY);
        if (fichasJSON) {
            fichasGuardadas = JSON.parse(fichasJSON);
            if (!Array.isArray(fichasGuardadas)) {
                fichasGuardadas = [];
            }
        }
    } catch (error) {
        console.error('Error al cargar fichas:', error);
        fichasGuardadas = [];
    }
}

/**
 * Guarda fichas en LocalStorage
 */
function guardarFichasEnLocalStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fichasGuardadas));
        return true;
    } catch (error) {
        console.error('Error al guardar fichas:', error);
        alert('Error al guardar en LocalStorage. Puede que el almacenamiento esté lleno.');
        return false;
    }
}

// ========================================
// MANEJO DEL FORMULARIO
// ========================================

/**
 * Genera un ID único para una ficha
 */
function generarId() {
    return 'ficha-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

/**
 * Obtiene los datos del formulario
 */
function obtenerDatosFormulario() {
    const formData = new FormData(fichaForm);

    const ficha = {
        id: fichaEnEdicion ? fichaEnEdicion.id : generarId(),
        categoria: formData.get('categoria'),
        nombre: formData.get('nombre'),
        nombreCientifico: formData.get('nombreCientifico') || '',
        descripcion: formData.get('descripcion') || '',
        imagen: imagenBase64,
        precio: formData.get('precio'),
        cuidados: {
            agua: {
                cantidad: formData.get('aguaCantidad'),
                frecuencia: formData.get('aguaFrecuencia')
            },
            luz: formData.get('luz'),
            clima: formData.get('clima'),
            facilidad: parseInt(formData.get('facilidad')),
            ubicacion: formData.get('ubicacion'),
            suelo: formData.get('suelo'),
            tamano: formData.get('tamano'),
            floracion: {
                tiene: floracionTiene.checked,
                temporada: formData.get('floracionTemporada') || ''
            }
        },
        fechaCreacion: fichaEnEdicion ? fichaEnEdicion.fechaCreacion : new Date().toISOString()
    };

    return ficha;
}

/**
 * Valida los datos del formulario
 */
function validarFormulario() {
    if (!imagenBase64) {
        alert('Por favor, selecciona una imagen para la planta');
        return false;
    }

    if (!fichaForm.checkValidity()) {
        fichaForm.reportValidity();
        return false;
    }

    return true;
}

/**
 * Guarda una nueva ficha
 */
function guardarFicha(event) {
    event.preventDefault();

    if (!validarFormulario()) {
        return;
    }

    const ficha = obtenerDatosFormulario();

    if (fichaEnEdicion) {
        // Editar ficha existente
        const index = fichasGuardadas.findIndex(f => f.id === fichaEnEdicion.id);
        if (index !== -1) {
            fichasGuardadas[index] = ficha;
        }
    } else {
        // Agregar nueva ficha
        fichasGuardadas.push(ficha);
    }

    if (guardarFichasEnLocalStorage()) {
        alert('¡Ficha guardada exitosamente!');
        limpiarFormulario();
        actualizarEstadisticas();

        // Si la sección de fichas está visible, actualizarla
        if (fichasGuardadasSection.style.display !== 'none') {
            mostrarFichasGuardadas();
        }
    }
}

/**
 * Limpia el formulario
 */
function limpiarFormulario() {
    fichaForm.reset();
    imagenBase64 = null;
    fichaEnEdicion = null;
    imagenPreview.innerHTML = '';
    previewContainer.innerHTML = '<p class="preview-empty">Completa el formulario para ver la previsualización</p>';
    camposEspecificos.style.display = 'none';
    floracionTemporadaGroup.style.display = 'none';
    facilidadValue.textContent = '3';
}

// ========================================
// PREVISUALIZACIÓN
// ========================================

/**
 * Muestra la previsualización de la ficha
 */
function mostrarPrevisualizacion() {
    if (!validarFormulario()) {
        return;
    }

    const ficha = obtenerDatosFormulario();
    previewContainer.innerHTML = generarFichaTecnicaHTML(ficha);
}

/**
 * Genera el HTML de la ficha técnica
 */
function generarFichaTecnicaHTML(ficha) {
    const estrellas = generarEstrellas(ficha.cuidados.facilidad);

    return `
        <div class="ficha-tecnica">
            <div class="ficha-header categoria-${ficha.categoria}">
                <div class="ficha-categoria">${ficha.categoria}</div>
                <div class="ficha-nombre">${ficha.nombre}</div>
            </div>

            <div class="ficha-body">
                <div class="ficha-item">
                    <div class="ficha-icon">💧</div>
                    <div class="ficha-content">
                        <div class="ficha-label">Riego</div>
                        <div class="ficha-value">${ficha.cuidados.agua.cantidad}</div>
                        <div class="ficha-value">${ficha.cuidados.agua.frecuencia}</div>
                    </div>
                </div>

                <div class="ficha-item">
                    <div class="ficha-icon">☀️</div>
                    <div class="ficha-content">
                        <div class="ficha-label">Luz</div>
                        <div class="ficha-value">${ficha.cuidados.luz}</div>
                    </div>
                </div>

                <div class="ficha-item">
                    <div class="ficha-icon">🌡️</div>
                    <div class="ficha-content">
                        <div class="ficha-label">Clima</div>
                        <div class="ficha-value">${ficha.cuidados.clima}</div>
                    </div>
                </div>

                <div class="ficha-item">
                    <div class="ficha-icon">⭐</div>
                    <div class="ficha-content">
                        <div class="ficha-label">Facilidad</div>
                        <div class="ficha-stars">${estrellas}</div>
                    </div>
                </div>

                <div class="ficha-item">
                    <div class="ficha-icon">🏠</div>
                    <div class="ficha-content">
                        <div class="ficha-label">Ubicación</div>
                        <div class="ficha-value">${ficha.cuidados.ubicacion}</div>
                    </div>
                </div>

                <div class="ficha-item">
                    <div class="ficha-icon">🌱</div>
                    <div class="ficha-content">
                        <div class="ficha-label">Suelo</div>
                        <div class="ficha-value">${ficha.cuidados.suelo}</div>
                    </div>
                </div>

                <div class="ficha-item">
                    <div class="ficha-icon">📏</div>
                    <div class="ficha-content">
                        <div class="ficha-label">Tamaño</div>
                        <div class="ficha-value">${ficha.cuidados.tamano}</div>
                    </div>
                </div>

                ${ficha.cuidados.floracion.tiene ? `
                    <div class="ficha-item">
                        <div class="ficha-icon">🌸</div>
                        <div class="ficha-content">
                            <div class="ficha-label">Floración</div>
                            <div class="ficha-value">${ficha.cuidados.floracion.temporada}</div>
                        </div>
                    </div>
                ` : ''}
            </div>

            ${ficha.nombreCientifico ? `
                <div class="ficha-footer">
                    ${ficha.nombreCientifico}
                </div>
            ` : ''}
        </div>
    `;
}

/**
 * Genera estrellas para la calificación
 */
function generarEstrellas(cantidad) {
    return '★'.repeat(cantidad) + '☆'.repeat(5 - cantidad);
}

// ========================================
// MANEJO DE IMÁGENES
// ========================================

/**
 * Procesa la imagen seleccionada
 */
function procesarImagen(event) {
    const file = event.target.files[0];

    if (!file) {
        imagenBase64 = null;
        imagenPreview.innerHTML = '';
        return;
    }

    if (!file.type.startsWith('image/')) {
        alert('Por favor, selecciona un archivo de imagen válido');
        imagenInput.value = '';
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        imagenBase64 = e.target.result;
        imagenPreview.innerHTML = `<img src="${imagenBase64}" alt="Vista previa">`;
    };

    reader.onerror = function() {
        alert('Error al leer la imagen');
        imagenInput.value = '';
    };

    reader.readAsDataURL(file);
}

// ========================================
// DESCARGA DE FICHAS
// ========================================

/**
 * Descarga todas las fichas como archivos JSON
 */
function descargarTodasLasFichas() {
    if (fichasGuardadas.length === 0) {
        alert('No hay fichas para descargar');
        return;
    }

    mostrarConfirmacion(
        'Descargar Fichas',
        `¿Deseas descargar ${fichasGuardadas.length} ficha(s) como archivos JSON? También se descargará el archivo index.json.`,
        () => {
            const nombresArchivos = [];

            // Descargar cada ficha
            fichasGuardadas.forEach(ficha => {
                const nombreArchivo = descargarFichaComoJSON(ficha);
                nombresArchivos.push(nombreArchivo);
            });

            // Descargar archivo index.json
            descargarIndexJSON(nombresArchivos);

            alert(`Se han descargado ${fichasGuardadas.length} fichas + index.json\n\nColoca todos los archivos en la carpeta ./fichas/ de tu proyecto.`);
        }
    );
}

/**
 * Descarga una ficha individual como archivo JSON
 * @returns {string} Nombre del archivo descargado
 */
function descargarFichaComoJSON(ficha) {
    const nombreArchivo = sanitizarNombreArchivo(ficha.nombre) + '.json';
    const contenidoJSON = JSON.stringify(ficha, null, 2);
    const blob = new Blob([contenidoJSON], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = nombreArchivo;
    link.click();

    URL.revokeObjectURL(url);
    return nombreArchivo;
}

/**
 * Descarga el archivo index.json con la lista de todas las fichas
 */
function descargarIndexJSON(nombresArchivos) {
    const contenidoJSON = JSON.stringify(nombresArchivos, null, 2);
    const blob = new Blob([contenidoJSON], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'index.json';
    link.click();

    URL.revokeObjectURL(url);
}

/**
 * Sanitiza un nombre para usarlo como nombre de archivo
 */
function sanitizarNombreArchivo(nombre) {
    return nombre
        .toLowerCase()
        .replace(/[áàäâ]/g, 'a')
        .replace(/[éèëê]/g, 'e')
        .replace(/[íìïî]/g, 'i')
        .replace(/[óòöô]/g, 'o')
        .replace(/[úùüû]/g, 'u')
        .replace(/ñ/g, 'n')
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}

// ========================================
// VISUALIZACIÓN DE FICHAS GUARDADAS
// ========================================

/**
 * Muestra/oculta la sección de fichas guardadas
 */
function toggleFichasGuardadas() {
    if (fichasGuardadasSection.style.display === 'none' || !fichasGuardadasSection.style.display) {
        mostrarFichasGuardadas();
        fichasGuardadasSection.style.display = 'block';
        btnVerFichas.textContent = '🙈 Ocultar Fichas Guardadas';
    } else {
        fichasGuardadasSection.style.display = 'none';
        btnVerFichas.textContent = '👁️ Ver Fichas Guardadas';
    }
}

/**
 * Renderiza la lista de fichas guardadas
 */
function mostrarFichasGuardadas() {
    if (fichasGuardadas.length === 0) {
        listaFichas.innerHTML = '<p class="preview-empty">No hay fichas guardadas</p>';
        return;
    }

    listaFichas.innerHTML = fichasGuardadas
        .map(ficha => crearItemFicha(ficha))
        .join('');

    // Agregar event listeners
    document.querySelectorAll('.btn-eliminar-ficha').forEach(btn => {
        btn.addEventListener('click', () => {
            const fichaId = btn.dataset.fichaId;
            eliminarFicha(fichaId);
        });
    });

    document.querySelectorAll('.btn-editar-ficha').forEach(btn => {
        btn.addEventListener('click', () => {
            const fichaId = btn.dataset.fichaId;
            editarFicha(fichaId);
        });
    });
}

/**
 * Crea el HTML de un item de ficha en la lista
 */
function crearItemFicha(ficha) {
    return `
        <div class="ficha-item-lista">
            <div class="ficha-item-info">
                <div class="ficha-item-nombre">${ficha.nombre}</div>
                <div class="ficha-item-categoria">${ficha.categoria} - $${parseFloat(ficha.precio).toFixed(2)}</div>
            </div>
            <div class="ficha-item-actions">
                <button class="btn-icon btn-editar-ficha" data-ficha-id="${ficha.id}" title="Editar">
                    ✏️
                </button>
                <button class="btn-icon btn-eliminar-ficha" data-ficha-id="${ficha.id}" title="Eliminar">
                    🗑️
                </button>
            </div>
        </div>
    `;
}

/**
 * Edita una ficha existente
 */
function editarFicha(fichaId) {
    const ficha = fichasGuardadas.find(f => f.id === fichaId);
    if (!ficha) return;

    fichaEnEdicion = ficha;

    // Llenar el formulario con los datos de la ficha
    document.getElementById('categoria').value = ficha.categoria;
    document.getElementById('nombre').value = ficha.nombre;
    document.getElementById('nombreCientifico').value = ficha.nombreCientifico;
    document.getElementById('descripcion').value = ficha.descripcion;
    document.getElementById('precio').value = ficha.precio;
    document.getElementById('aguaCantidad').value = ficha.cuidados.agua.cantidad;
    document.getElementById('aguaFrecuencia').value = ficha.cuidados.agua.frecuencia;
    document.getElementById('luz').value = ficha.cuidados.luz;
    document.getElementById('clima').value = ficha.cuidados.clima;
    document.getElementById('facilidad').value = ficha.cuidados.facilidad;
    facilidadValue.textContent = ficha.cuidados.facilidad;
    document.getElementById('ubicacion').value = ficha.cuidados.ubicacion;
    document.getElementById('suelo').value = ficha.cuidados.suelo;
    document.getElementById('tamano').value = ficha.cuidados.tamano;
    document.getElementById('floracionTiene').checked = ficha.cuidados.floracion.tiene;

    if (ficha.cuidados.floracion.tiene) {
        floracionTemporadaGroup.style.display = 'block';
        document.getElementById('floracionTemporada').value = ficha.cuidados.floracion.temporada;
    }

    imagenBase64 = ficha.imagen;
    imagenPreview.innerHTML = `<img src="${ficha.imagen}" alt="Vista previa">`;

    // Scroll al formulario
    window.scrollTo({ top: 0, behavior: 'smooth' });

    alert('Ficha cargada para edición. Modifica los campos y guarda los cambios.');
}

/**
 * Elimina una ficha
 */
function eliminarFicha(fichaId) {
    const ficha = fichasGuardadas.find(f => f.id === fichaId);
    if (!ficha) return;

    mostrarConfirmacion(
        'Eliminar Ficha',
        `¿Estás seguro de eliminar la ficha "${ficha.nombre}"? Esta acción no se puede deshacer.`,
        () => {
            fichasGuardadas = fichasGuardadas.filter(f => f.id !== fichaId);
            guardarFichasEnLocalStorage();
            mostrarFichasGuardadas();
            actualizarEstadisticas();
            alert('Ficha eliminada exitosamente');
        }
    );
}

// ========================================
// LIMPIAR TODO
// ========================================

/**
 * Limpia todo el LocalStorage
 */
function limpiarTodoLocalStorage() {
    mostrarConfirmacion(
        'Limpiar Todo',
        '⚠️ ADVERTENCIA: Esto eliminará TODAS las fichas guardadas en LocalStorage. Esta acción no se puede deshacer. ¿Estás seguro?',
        () => {
            fichasGuardadas = [];
            guardarFichasEnLocalStorage();
            listaFichas.innerHTML = '';
            fichasGuardadasSection.style.display = 'none';
            btnVerFichas.textContent = '👁️ Ver Fichas Guardadas';
            actualizarEstadisticas();
            alert('LocalStorage limpiado exitosamente');
        }
    );
}

// ========================================
// ESTADÍSTICAS
// ========================================

/**
 * Actualiza las estadísticas mostradas
 */
function actualizarEstadisticas() {
    totalFichas.textContent = fichasGuardadas.length;

    const categoriasUnicas = new Set(fichasGuardadas.map(f => f.categoria));
    totalCategorias.textContent = categoriasUnicas.size;
}

// ========================================
// MODAL DE CONFIRMACIÓN
// ========================================

let accionConfirmacion = null;

/**
 * Muestra el modal de confirmación
 */
function mostrarConfirmacion(titulo, mensaje, callback) {
    confirmTitle.textContent = titulo;
    confirmMessage.textContent = mensaje;
    accionConfirmacion = callback;
    confirmModal.classList.add('active');
}

/**
 * Cierra el modal de confirmación
 */
function cerrarConfirmacion() {
    confirmModal.classList.remove('active');
    accionConfirmacion = null;
}

/**
 * Ejecuta la acción confirmada
 */
function ejecutarConfirmacion() {
    if (accionConfirmacion) {
        accionConfirmacion();
    }
    cerrarConfirmacion();
}

// ========================================
// CAMPOS DINÁMICOS POR CATEGORÍA
// ========================================

/**
 * Maneja el cambio de categoría para mostrar campos específicos
 */
function manejarCambioCategoria() {
    const categoria = categoriaSelect.value;

    // Por ahora, todas las categorías usan los mismos campos base
    // Esto puede expandirse en el futuro para agregar campos específicos
    camposEspecificos.style.display = 'none';
}

// ========================================
// EVENT LISTENERS
// ========================================

/**
 * Inicializa todos los event listeners
 */
function inicializarEventos() {
    // Formulario
    fichaForm.addEventListener('submit', guardarFicha);

    // Previsualización
    btnPreview.addEventListener('click', (e) => {
        e.preventDefault();
        mostrarPrevisualizacion();
    });

    // Imagen
    imagenInput.addEventListener('change', procesarImagen);

    // Facilidad slider
    facilidadInput.addEventListener('input', (e) => {
        facilidadValue.textContent = e.target.value;
    });

    // Floración
    floracionTiene.addEventListener('change', (e) => {
        floracionTemporadaGroup.style.display = e.target.checked ? 'block' : 'none';
    });

    // Categoría
    categoriaSelect.addEventListener('change', manejarCambioCategoria);

    // Gestión
    btnDescargar.addEventListener('click', descargarTodasLasFichas);
    btnVerFichas.addEventListener('click', toggleFichasGuardadas);
    btnLimpiarTodo.addEventListener('click', limpiarTodoLocalStorage);

    // Modal de confirmación
    btnConfirm.addEventListener('click', ejecutarConfirmacion);
    btnCancelConfirm.addEventListener('click', cerrarConfirmacion);

    // Cerrar modal al hacer click fuera
    confirmModal.addEventListener('click', (e) => {
        if (e.target === confirmModal) {
            cerrarConfirmacion();
        }
    });

    // ESC para cerrar modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && confirmModal.classList.contains('active')) {
            cerrarConfirmacion();
        }
    });
}
