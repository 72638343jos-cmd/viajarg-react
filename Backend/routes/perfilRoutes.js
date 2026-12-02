
import express from "express";

import {
  registrarPerfil,
  guardarOnboarding,
  listarPerfiles,
  obtenerPerfil
} from "../controllers/perfilController.js";

import { verificarToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

// 1. Registrar una nueva viajera
router.post("/", registrarPerfil);

// 2. Obtener las viajeras para el feed
router.get("/", verificarToken, listarPerfiles);

// 3. Consultar una viajera por su ID
router.get("/:id", verificarToken, obtenerPerfil);

// 4. Guardar las preferencias del onboarding
router.put("/:id/onboarding", verificarToken, guardarOnboarding);

export default router;
