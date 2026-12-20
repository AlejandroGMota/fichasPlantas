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
const imprimirSection = document.getElementById('imprimirSection');
const btnImprimirCatalogo = document.getElementById('btnImprimirCatalogo');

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
 * Implementa lazy loading: carga las primeras 4 de inmediato, el resto progresivamente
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

        // Número de fichas a cargar inicialmente (las visibles en pantalla)
        const FICHAS_INICIALES = 4;

        // Cargar las primeras fichas de inmediato (prioritarias)
        const archivosPrioritarios = archivos.slice(0, FICHAS_INICIALES);
        const archivosRestantes = archivos.slice(FICHAS_INICIALES);

        // Cargar fichas prioritarias
        for (const archivo of archivosPrioritarios) {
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

        console.log(`✅ Cargadas ${fichas.length} fichas iniciales`);

        // Cargar el resto de fichas de forma diferida (sin bloquear la UI)
        if (archivosRestantes.length > 0) {
            // Usar requestIdleCallback si está disponible, sino setTimeout
            const cargarRestantes = async () => {
                for (const archivo of archivosRestantes) {
                    try {
                        const response = await fetch(FICHAS_FOLDER + archivo);
                        if (response.ok) {
                            const ficha = await response.json();
                            fichas.push(ficha);

                            // Actualizar el catálogo incrementalmente. Si la misma ficha ya
                            // venía de LocalStorage (se creó aquí y luego se descargó a
                            // ./fichas/), el archivo la reemplaza en vez de duplicarla.
                            const i = todasLasFichas.findIndex(f => f.id === ficha.id);
                            if (i >= 0) todasLasFichas[i] = ficha;
                            else todasLasFichas.push(ficha);
                            todasLasFichas.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
                            aplicarFiltro();
                        }
                    } catch (error) {
                        console.warn(`Error al cargar ficha ${archivo}:`, error);
                    }
                }
                console.log(`✅ Todas las fichas cargadas (${fichas.length} total)`);
            };

            // Programar carga diferida
            if ('requestIdleCallback' in window) {
                requestIdleCallback(() => cargarRestantes());
            } else {
                setTimeout(() => cargarRestantes(), 100);
            }
        }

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
        imprimirSection.style.display = 'none';
        return;
    }

    // Ocultar estado vacío y mostrar botón de imprimir
    emptyState.style.display = 'none';
    imprimirSection.style.display = 'block';

    // Renderizar fichas
    catalogoContainer.innerHTML = fichasFiltradas.map(ficha => crearTarjetaPlanta(ficha)).join('');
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
// IMPRESIÓN Y GENERACIÓN DE PDF
// ========================================

// Variable para trackear si las librerías ya fueron cargadas
let libreriasPDF_Cargadas = false;

/**
 * Carga un script de manera dinámica
 * @param {string} src - URL del script
 * @returns {Promise} - Promesa que se resuelve cuando el script se carga
 */
function cargarScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

/**
 * Carga las librerías necesarias para generar PDF
 * Solo se cargan una vez, en el primer uso
 */
async function cargarLibreriasPDF() {
    if (libreriasPDF_Cargadas) return;

    try {
        // Cargar jsPDF
        await cargarScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');

        // Cargar html2canvas
        await cargarScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');

        libreriasPDF_Cargadas = true;
    } catch (error) {
        throw new Error('Error al cargar las librerías de PDF');
    }
}

/**
 * Genera un PDF con todas las fichas técnicas
 * Formato: 1 ficha por página en hoja carta (letter)
 * Para imprimir: configurar impresora a 4 páginas por hoja = 4 fichas por hoja
 */
async function imprimirCatalogo() {
    // Mostrar indicador de carga
    const btnImprimir = document.getElementById('btnImprimirCatalogo');
    const textoOriginal = btnImprimir.textContent;
    btnImprimir.textContent = '⏳ Cargando librerías...';
    btnImprimir.disabled = true;

    try {
        // Cargar librerías si no están cargadas
        await cargarLibreriasPDF();

        btnImprimir.textContent = '⏳ Generando PDF...';

        // Obtener todas las fichas técnicas del DOM
        const fichasTecnicas = document.querySelectorAll('.ficha-tecnica');

        if (fichasTecnicas.length === 0) {
            alert('No hay fichas para generar el PDF');
            btnImprimir.textContent = textoOriginal;
            btnImprimir.disabled = false;
            return;
        }

        // Crear instancia de jsPDF
        const { jsPDF } = window.jspdf;

        // Hoja carta (letter): 8.5 x 11 pulgadas = 215.9mm x 279.4mm
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'letter'
        });

        // Procesar cada ficha
        for (let i = 0; i < fichasTecnicas.length; i++) {
            const ficha = fichasTecnicas[i];

            // Actualizar progreso
            btnImprimir.textContent = `⏳ Procesando ${i + 1}/${fichasTecnicas.length}...`;

            // Capturar la ficha como imagen usando html2canvas
            const canvas = await html2canvas(ficha, {
                scale: 3, // Mayor calidad para que se vea bien
                backgroundColor: '#ffffff',
                logging: false,
                width: ficha.offsetWidth,
                height: ficha.offsetHeight
            });

            // Convertir canvas a imagen
            const imgData = canvas.toDataURL('image/png');

            // Agregar nueva página si no es la primera
            if (i > 0) {
                pdf.addPage();
            }

            // Dimensiones de la ficha original (aprox 11cm x 10.79cm)
            const fichaWidth = 110; // mm
            const fichaHeight = 107.9; // mm

            // Calcular posición para centrar la ficha en la página
            const pageWidth = 215.9;
            const pageHeight = 279.4;
            const x = (pageWidth - fichaWidth) / 2;
            const y = (pageHeight - fichaHeight) / 2;

            // Agregar la ficha centrada en la página
            pdf.addImage(imgData, 'PNG', x, y, fichaWidth, fichaHeight);
        }

        // Descargar el PDF
        const fecha = new Date().toISOString().split('T')[0];
        pdf.save(`Catalogo-Plantas-${fecha}.pdf`);

        // Mensaje de éxito
        btnImprimir.textContent = '✅ PDF generado';
        setTimeout(() => {
            btnImprimir.textContent = textoOriginal;
            btnImprimir.disabled = false;
        }, 2000);

    } catch (error) {
        console.error('Error al generar PDF:', error);
        alert('Error al generar el PDF. Por favor, intenta nuevamente.');
        btnImprimir.textContent = textoOriginal;
        btnImprimir.disabled = false;
    }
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

    // Botón de imprimir catálogo completo
    btnImprimirCatalogo.addEventListener('click', imprimirCatalogo);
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
