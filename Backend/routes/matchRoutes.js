
import express from "express";

import {
  enviarSolicitud,
  verSolicitudesRecibidas,
  cambiarEstadoMatch,
  verMatchesActivos,
  toggleGuardado,
  listarGuardados,
  verSolicitudesEnviadas,
  retirarSolicitudEnviada,
  cancelarMatchConfirmado
} from "../controllers/matchController.js";

import { verificarToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

// 1. Enviar una solicitud de match
router.post("/", verificarToken, enviarSolicitud);

// 2. Consultar las solicitudes recibidas
router.get(
  "/recibidos/:perfilId",
  verificarToken,
  verSolicitudesRecibidas
);

// 3. Aceptar o rechazar una solicitud
router.put(
  "/:id/estado",
  verificarToken,
  cambiarEstadoMatch
);

// 4. Consultar los matches confirmados
router.get(
  "/activos/:perfilId",
  verificarToken,
  verMatchesActivos
);

// 5. Guardar / desguardar un perfil (toggle)
router.post(
  "/guardados",
  verificarToken,
  toggleGuardado
);

// 6. Listar perfiles guardados
router.get(
  "/guardados/:perfilId",
  verificarToken,
  listarGuardados
);

// 7. Listar solicitudes enviadas pendientes
router.get(
  "/enviados/:perfilId",
  verificarToken,
  verSolicitudesEnviadas
);

// 8. Retirar una solicitud enviada
router.delete(
  "/enviados/:id",
  verificarToken,
  retirarSolicitudEnviada
);

// Cancelar match confirmado
router.delete(
  "/activos/:id",
  verificarToken,
  cancelarMatchConfirmado
);

export default router;
