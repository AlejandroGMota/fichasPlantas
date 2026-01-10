# Fichas Técnicas de Plantas

Sistema para crear, gestionar e imprimir fichas técnicas de plantas con diseño profesional y categorización por tipos.

## Descripción del Proyecto

Este proyecto permite crear fichas técnicas de plantas de forma digital para:
- Mostrar en dispositivos móviles en el local físico
- Imprimir en formato 1/4 de hoja tamaño carta
- Mantener un catálogo digital organizado por categorías
- Gestionar precios y fotografías de forma independiente a la ficha imprimible

## Estructura del Proyecto

```
fichasPlantas/
├── README.md                 # Este archivo
├── index.html                # Página pública de visualización
├── crear-fichas.html         # Página de administración para crear fichas
├── styles.css                # Estilos globales y diseño de fichas
├── index.js                  # Funcionalidad de la página pública
├── crear-fichas.js           # Funcionalidad del panel de administración
└── fichas/                   # Carpeta con fichas en formato JSON
    └── (archivos .json generados automáticamente)
```

## Funcionalidades

### Página Pública (index.html)
- Visualización de todas las fichas de plantas
- Muestra foto, precio y ficha técnica imprimible
- Las fichas se cargan desde:
  - Archivos JSON en la carpeta `./fichas/`
  - LocalStorage del navegador
- Validación automática para evitar duplicados
- Botón de impresión individual para cada ficha

### Panel de Administración (crear-fichas.html)
- Formulario para crear nuevas fichas de plantas
- Campos dinámicos según la categoría seleccionada
- Subida de imagen de la planta
- Asignación de precio
- Previsualización de la ficha antes de guardar
- Almacenamiento en LocalStorage
- **Botón de descarga** para exportar todas las fichas del LocalStorage como archivos JSON en la carpeta `./fichas/`

## Categorías de Plantas

El sistema soporta diferentes categorías con códigos de color distintivos:

| Categoría | Color | Información Específica |
|-----------|-------|------------------------|
| **Suculentas** | Verde (#4CAF50) | Riego mínimo, resistencia a sequía |
| **Tropicales** | Azul (#2196F3) | Humedad alta, temperatura constante |
| **Aromáticas** | Morado (#9C27B0) | Usos culinarios, época de cosecha |
| **Ornamentales** | Rosa (#E91E63) | Época de floración, colores de flor |
| **Cactáceas** | Naranja (#FF9800) | Exposición solar, espinas |
| **Helechos** | Verde oscuro (#1B5E20) | Humedad, sombra |

## Estructura de Datos de una Ficha

Cada ficha se guarda como un objeto JSON con la siguiente estructura:

```json
{
  "id": "planta-001",
  "categoria": "Suculentas",
  "nombre": "Echeveria Elegans",
  "nombreCientifico": "Echeveria elegans",
  "descripcion": "Suculenta de roseta compacta con hojas azul-grisáceas",
  "imagen": "data:image/jpeg;base64,...",
  "precio": "150.00",
  "cuidados": {
    "agua": {
      "cantidad": "Baja",
      "frecuencia": "Cada 15-20 días"
    },
    "luz": "Sol directo o semisombra",
    "clima": "Cálido y seco",
    "facilidad": 4,
    "ubicacion": "Interior/Exterior",
    "suelo": "Cactáceas con drenaje",
    "tamano": "15-20 cm",
    "floracion": {
      "tiene": true,
      "temporada": "Primavera"
    }
  },
  "fechaCreacion": "2026-01-10T12:00:00.000Z"
}
```

### Campos Comunes (todas las categorías)

- `id`: Identificador único (generado automáticamente)
- `categoria`: Tipo de planta
- `nombre`: Nombre común
- `nombreCientifico`: Nombre científico (opcional)
- `descripcion`: Descripción breve
- `imagen`: Foto en formato base64 o URL
- `precio`: Precio en formato decimal
- `fechaCreacion`: Timestamp de creación

### Campos de Cuidados

- **agua.cantidad**: "Baja", "Media", "Alta"
- **agua.frecuencia**: Descripción textual (ej: "Cada 3 días")
- **luz**: Requerimientos de iluminación
- **clima**: Clima ideal
- **facilidad**: Puntuación del 1 al 5 (1 = muy difícil, 5 = muy fácil)
- **ubicacion**: "Interior", "Exterior", "Interior/Exterior"
- **suelo**: Tipo de sustrato recomendado
- **tamano**: Tamaño promedio de crecimiento
- **floracion.tiene**: Boolean si da flor
- **floracion.temporada**: Época de floración

### Campos Específicos por Categoría

**Suculentas/Cactáceas:**
- `resistenciaSequia`: Boolean
- `propagacion`: Método de reproducción

**Tropicales:**
- `humedad`: Porcentaje ideal
- `temperatura`: Rango en °C

**Aromáticas:**
- `usosCulinarios`: Array de usos
- `epocaCosecha`: Temporada

**Ornamentales:**
- `coloresFlor`: Array de colores
- `aroma`: Boolean

## Iconografía

Las fichas utilizan iconos para representar visualmente la información:

- 💧 Agua
- ☀️ Luz solar
- 🌡️ Clima
- ⭐ Facilidad de cuidado
- 🏠 Interior/Exterior
- 🌱 Tipo de suelo
- 📏 Tamaño
- 🌸 Floración

## Diseño de Fichas Imprimibles

### Dimensiones
- **Formato**: 1/4 de hoja tamaño carta
- **Medidas**: 13.97 cm × 10.79 cm (5.5" × 4.25")
- **Orientación**: Horizontal (landscape)

### Elementos de Diseño
- Barra de color superior según categoría
- Nombre de la planta destacado
- Iconos para cada tipo de información
- Diseño limpio sin saturación
- Tipografía legible para impresión

### Zonas de la Ficha
1. **Header**: Categoría + nombre
2. **Cuerpo**: Información con iconos en grid
3. **Footer**: Nombre científico (si aplica)

## Uso del Sistema

### Para Crear Fichas

1. Abrir [crear-fichas.html](crear-fichas.html)
2. Seleccionar la categoría de la planta
3. Llenar el formulario con la información
4. Subir una imagen de la planta
5. Asignar un precio
6. Previsualizar la ficha
7. Guardar en LocalStorage

### Para Descargar Fichas

1. En [crear-fichas.html](crear-fichas.html), clic en el botón "Descargar Todas las Fichas"
2. Se descargarán automáticamente:
   - Archivos JSON individuales para cada ficha (formato: `nombre-de-la-planta.json`)
   - Archivo `index.json` con la lista de todas las fichas
3. Coloca TODOS los archivos descargados en la carpeta `./fichas/` de tu proyecto
4. El archivo `index.json` es necesario para que [index.html](index.html) pueda cargar las fichas automáticamente
5. Estos archivos sirven como respaldo y se cargarán automáticamente en la página pública

### Para Visualizar Fichas

1. Abrir [index.html](index.html)
2. Se cargarán automáticamente:
   - Fichas desde `./fichas/*.json`
   - Fichas desde LocalStorage (que no estén duplicadas)
3. Cada ficha mostrará:
   - Foto de la planta (elemento independiente)
   - Precio (elemento independiente)
   - Ficha técnica imprimible
4. Usar el botón "Imprimir Ficha" para imprimir solo la ficha técnica

## Tecnologías Utilizadas

- **HTML5**: Estructura semántica
- **CSS3**: Diseño responsivo y estilos de impresión
- **JavaScript (Vanilla)**: Lógica de negocio sin dependencias
- **LocalStorage API**: Almacenamiento local del navegador
- **FileReader API**: Lectura de imágenes
- **Print Media Queries**: Estilos específicos para impresión

## Notas Importantes

1. **Sin duplicados**: El sistema valida automáticamente que las fichas de la carpeta `./fichas/` no se dupliquen con las del LocalStorage
2. **Persistencia**: Las fichas se guardan en LocalStorage y opcionalmente se exportan como JSON
3. **Responsive**: Optimizado para dispositivos móviles en el local físico
4. **Impresión**: Cada ficha puede imprimirse individualmente en el tamaño especificado
5. **Sin backend**: Todo el sistema funciona del lado del cliente, no requiere servidor

## Flujo de Trabajo Recomendado

1. Crear fichas en `crear-fichas.html`
2. Verificar en la previsualización
3. Guardar en LocalStorage
4. Descargar todas las fichas como JSON (respaldo)
5. Visualizar en `index.html` desde cualquier dispositivo
6. Imprimir fichas según sea necesario

## Mantenimiento

### Agregar Nueva Categoría

1. Editar [crear-fichas.js](crear-fichas.js) y agregar la categoría al array `CATEGORIAS`
2. Definir el color asociado
3. Agregar campos específicos si los requiere
4. Actualizar [styles.css](styles.css) con el nuevo color

### Backup de Datos

- Usar el botón "Descargar Todas las Fichas" regularmente
- Los archivos JSON pueden versionarse en un sistema de control de versiones
- Para restaurar: copiar archivos JSON a la carpeta `./fichas/`

## Licencia

Este proyecto es de uso interno para gestión de catálogo de plantas.
