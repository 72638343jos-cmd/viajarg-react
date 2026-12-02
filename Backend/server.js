
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";

import matchRouter from "./routes/matchRoutes.js";
import authRouter from "./routes/authRoutes.js";
import perfilRouter from "./routes/perfilRoutes.js";
import indexRouter from "./routes/indexRoutes.js";

import { conectarDB } from "./config/db.js";

// ========================================
// 1. CONFIGURACIÓN DEL SERVIDOR
// ========================================

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Obtener la ubicación del backend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ubicación del frontend
const frontendPath = path.resolve(
  __dirname,
  "../Frontend-ViajARG"
);

// ========================================
// 2. MIDDLEWARES
// ========================================

// Permitir recibir datos JSON
app.use(express.json());

// Mantener CORS para compatibilidad
app.use(cors());

// ========================================
// 3. RUTAS DEL BACKEND
// ========================================

// Perfiles y onboarding
app.use("/api/perfiles", perfilRouter);

// Registro de sesiones y login
app.use("/api/auth", authRouter);

// Solicitudes, matches y guardados
app.use("/api/matches", matchRouter);

// ========================================
// 4. SERVIR EL FRONTEND
// ========================================

// Publicar HTML, CSS, JavaScript e imágenes
app.use(express.static(frontendPath));

// Conservar las rutas generales existentes
// como respaldo cuando no se encuentre un
// archivo estático.
app.use("/", indexRouter);

// ========================================
// 5. INICIAR EL SERVIDOR
// ========================================

async function iniciarServidor() {
  try {

    // Conectar a MongoDB Atlas
    await conectarDB();

    // Iniciar Express
    app.listen(PORT, () => {
      console.log(
        `Servidor ViajARG corriendo en el puerto ${PORT}`
      );

      console.log(
        `Frontend disponible en http://localhost:${PORT}`
      );

      console.log(
        `API disponible en http://localhost:${PORT}/api`
      );
    });

  } catch (error) {
    console.error(
      "Error al iniciar ViajARG:",
      error.message
    );

    process.exit(1);
  }
}

iniciarServidor();
