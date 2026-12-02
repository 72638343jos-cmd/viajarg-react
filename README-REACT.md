# ViajARG — Versión React

Migración del frontend original HTML, CSS y JavaScript
a React, manteniendo Express y MongoDB Atlas.

## Requisitos

- Node.js 24 (versión utilizada en el desarrollo).
- npm.
- Cuenta y conexión a MongoDB Atlas.
- VS Code o terminal.
- Navegador actualizado.

## 1. Preparar el backend

Abrir una terminal en la carpeta Backend:

```bash
cd Backend
npm ci
```

Copiar `.env.example` a `.env` y configurar:

- MONGODB_URI: conexión real a MongoDB Atlas.
- JWT_SECRET: clave privada para firmar JWT.
- PORT: 3000.

No publicar `.env` ni incluirlo en Git.

MongoDB Atlas debe permitir la IP pública del equipo
desde el que se realiza la conexión.

Iniciar:

```bash
npm run dev
```

El backend debe indicar conexión correcta a MongoDB
y servidor funcionando en el puerto 3000.

## 2. Ejecutar React

Abrir OTRA terminal, desde la raíz del proyecto:

```bash
cd Frontend-React
npm ci
npm run dev
```

Abrir:

http://localhost:5173

IMPORTANTE:
El puerto 5173 abre la versión React.
El puerto 3000 abre el frontend original servido por Express.

Vite utiliza un proxy para enviar las peticiones
`/api` al backend Express del puerto 3000.

Deben mantenerse funcionando ambos servidores.

## 3. Compilar React

Desde Frontend-React:

```bash
npm run build
```

La compilación genera la carpeta `dist`.

La ejecución local probada utiliza `npm run dev`
con Express funcionando simultáneamente.

## Arquitectura

### Frontend React

- App.jsx: sesión y navegación principal.
- Dashboard.jsx: distribución de las secciones.
- components/: componentes reutilizables.
- pages/: pantallas de la aplicación.
- services/: peticiones HTTP al backend.
- data/: catálogos y opciones de formularios.

### Backend

- Node.js y Express.
- MongoDB Atlas y Mongoose.
- Autenticación mediante JWT.
- Endpoints REST de perfiles y matches.
- Algoritmo de compatibilidad centralizado.

## Funcionalidades conservadas

- Registro e inicio de sesión.
- Onboarding obligatorio.
- Edición del perfil.
- Descubrir viajeros y filtros.
- Compatibilidad calculada por el backend.
- Guardar y quitar perfiles.
- Enviar, aceptar, rechazar y retirar solicitudes.
- Matches confirmados.
- Protección del número de teléfono.
- Modo día y noche.
- Fondo turístico con rotación automática.

## Decisiones de migración

React organiza la interfaz en componentes reutilizables.

Se utiliza JSX para representar las pantallas,
props para comunicar componentes y useState para
administrar los valores de la interfaz.

useEffect permite cargar datos desde la API y
controlar efectos como la rotación de fotografías.

Los servicios separan las peticiones HTTP de los
componentes visuales.

Se conserva el backend original para no duplicar
la lógica de negocio ni modificar la base de datos.

Bootstrap y los estilos existentes permiten
mantener la identidad visual de ViajARG.

## Fotografías y licencias

Las cinco fotografías del fondo se cargan mediante
enlaces externos de Wikimedia Commons.

Los créditos, autores, licencias y enlaces originales
aparecen en el pie de página de la aplicación.

La rotación se realiza cada 9 segundos, salvo cuando
el navegador solicita reducir el movimiento.
