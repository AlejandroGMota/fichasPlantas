// ========================================
// CONSTANTES Y CONFIGURACIÓN
// ========================================
const STORAGE_KEY = 'fichas_plantas';
const FICHAS_FOLDER = './fichas/';

// ========================================
// ESTADO DE LA APLICACIÓN
// ========================================
let todasLasFichas = [];
let fichasFiltradas = [];
let categoriaActual = 'todas';

// ========================================
// ELEMENTOS DEL DOM
// ========================================
const catalogoContainer = document.getElementById('catalogoContainer');
const emptyState = document.getElementById('emptyState');
const categoryFilter = document.getElementById('categoryFilter');
const totalPlantas = document.getElementById('totalPlantas');
const printModal = document.getElementById('printModal');
const printArea = document.getElementById('printArea');
const btnPrint = document.getElementById('btnPrint');
const btnCancelPrint = document.getElementById('btnCancelPrint');
const closeModal = document.querySelector('.close-modal');

// ========================================
// INICIALIZACIÓN
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    cargarTodasLasFichas();
    inicializarEventos();
});

// ========================================
// CARGA DE FICHAS
// ========================================

/**
 * Carga fichas desde la carpeta ./fichas/ y desde LocalStorage
 * Evita duplicados usando el ID como clave única
 */
async function cargarTodasLasFichas() {
    const fichasMap = new Map();

    // 1. Cargar fichas desde la carpeta ./fichas/
    const fichasArchivos = await cargarFichasDesdeArchivos();
    fichasArchivos.forEach(ficha => {
        fichasMap.set(ficha.id, ficha);
    });

    // 2. Cargar fichas desde LocalStorage (solo las que no estén ya cargadas)
    const fichasLocalStorage = cargarFichasDesdeLocalStorage();
    fichasLocalStorage.forEach(ficha => {
        if (!fichasMap.has(ficha.id)) {
            fichasMap.set(ficha.id, ficha);
        }
    });

    // 3. Convertir Map a array
    todasLasFichas = Array.from(fichasMap.values());

    // 4. Ordenar por fecha de creación (más recientes primero)
    todasLasFichas.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));

    // 5. Aplicar filtro inicial
    aplicarFiltro();
}

/**
 * Carga fichas desde archivos JSON en la carpeta ./fichas/
 */
async function cargarFichasDesdeArchivos() {
    try {
        // Cargar el índice de fichas disponibles
        const responseIndex = await fetch(FICHAS_FOLDER + 'index.json');
        if (!responseIndex.ok) {
            console.warn('No se encontró el archivo index.json');
            return [];
        }

        const archivos = await responseIndex.json();
        const fichas = [];

        // Cargar cada ficha listada en el índice
        for (const archivo of archivos) {
            try {
                const response = await fetch(FICHAS_FOLDER + archivo);
                if (response.ok) {
                    const ficha = await response.json();
                    fichas.push(ficha);
                }
            } catch (error) {
                console.warn(`Error al cargar ficha ${archivo}:`, error);
            }
        }

        console.log(`✅ Cargadas ${fichas.length} fichas desde archivos`);
        return fichas;
    } catch (error) {
        console.warn('No se pudieron cargar fichas desde archivos:', error);
        return [];
    }
}

/**
 * Carga fichas desde LocalStorage
 */
function cargarFichasDesdeLocalStorage() {
    try {
        const fichasJSON = localStorage.getItem(STORAGE_KEY);
        if (!fichasJSON) return [];

        const fichas = JSON.parse(fichasJSON);
        return Array.isArray(fichas) ? fichas : [];
    } catch (error) {
        console.error('Error al cargar fichas desde LocalStorage:', error);
        return [];
    }
}

// ========================================
// FILTRADO
// ========================================

/**
 * Aplica el filtro de categoría actual
 */
function aplicarFiltro() {
    if (categoriaActual === 'todas') {
        fichasFiltradas = [...todasLasFichas];
    } else {
        fichasFiltradas = todasLasFichas.filter(ficha => ficha.categoria === categoriaActual);
    }

    renderizarCatalogo();
}

// ========================================
// RENDERIZADO
// ========================================

/**
 * Renderiza el catálogo completo
 */
function renderizarCatalogo() {
    // Actualizar estadísticas
    actualizarEstadisticas();

    // Si no hay fichas, mostrar estado vacío
    if (fichasFiltradas.length === 0) {
        catalogoContainer.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    // Ocultar estado vacío
    emptyState.style.display = 'none';

    // Renderizar fichas
    catalogoContainer.innerHTML = fichasFiltradas.map(ficha => crearTarjetaPlanta(ficha)).join('');

    // Agregar event listeners a los botones de imprimir
    document.querySelectorAll('.btn-imprimir').forEach(btn => {
        btn.addEventListener('click', () => {
            const fichaId = btn.dataset.fichaId;
            mostrarModalImpresion(fichaId);
        });
    });
}

/**
 * Crea el HTML de una tarjeta de planta
 */
function crearTarjetaPlanta(ficha) {
    return `
        <div class="planta-card" data-categoria="${ficha.categoria}">
            <img src="${ficha.imagen}" alt="${ficha.nombre}" class="planta-image">
            <div class="planta-info">
                <div class="planta-precio">
                    <span class="precio-label">Precio:</span>
                    $${parseFloat(ficha.precio).toFixed(2)}
                </div>
                ${generarFichaTecnicaHTML(ficha)}
                <button class="btn-imprimir" data-ficha-id="${ficha.id}">
                    🖨️ Imprimir Ficha
                </button>
            </div>
        </div>
    `;
}

/**
 * Genera el HTML de la ficha técnica imprimible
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
 * Genera estrellas para la calificación de facilidad
 */
function generarEstrellas(cantidad) {
    return '★'.repeat(cantidad) + '☆'.repeat(5 - cantidad);
}

/**
 * Actualiza las estadísticas mostradas
 */
function actualizarEstadisticas() {
    const total = fichasFiltradas.length;
    totalPlantas.textContent = `${total} planta${total !== 1 ? 's' : ''}`;
}

// ========================================
// IMPRESIÓN
// ========================================

/**
 * Muestra el modal de impresión con la ficha seleccionada
 */
function mostrarModalImpresion(fichaId) {
    const ficha = todasLasFichas.find(f => f.id === fichaId);
    if (!ficha) return;

    // Generar la ficha técnica en el área de impresión
    printArea.innerHTML = generarFichaTecnicaHTML(ficha);

    // Mostrar modal
    printModal.classList.add('active');
}

/**
 * Cierra el modal de impresión
 */
function cerrarModalImpresion() {
    printModal.classList.remove('active');
    printArea.innerHTML = '';
}

/**
 * Ejecuta la impresión de la ficha
 */
function imprimirFicha() {
    window.print();
}

// ========================================
// EVENT LISTENERS
// ========================================

/**
 * Inicializa todos los event listeners
 */
function inicializarEventos() {
    // Filtro de categoría
    categoryFilter.addEventListener('change', (e) => {
        categoriaActual = e.target.value;
        aplicarFiltro();
    });

    // Modal de impresión
    btnPrint.addEventListener('click', imprimirFicha);
    btnCancelPrint.addEventListener('click', cerrarModalImpresion);
    closeModal.addEventListener('click', cerrarModalImpresion);

    // Cerrar modal al hacer click fuera de él
    printModal.addEventListener('click', (e) => {
        if (e.target === printModal) {
            cerrarModalImpresion();
        }
    });

    // Cerrar modal con tecla ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && printModal.classList.contains('active')) {
            cerrarModalImpresion();
        }
    });
}

// ========================================
// UTILIDADES
// ========================================

/**
 * Formatea una fecha en formato legible
 */
function formatearFecha(fecha) {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
