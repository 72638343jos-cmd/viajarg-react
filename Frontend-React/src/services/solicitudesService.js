import { consultarMatchesAPI } from "./matchesService.js";
import { adaptarViajero } from "./viajerosService.js";

function adaptarSolicitud(solicitud, campoPerfil) {
  const perfil = solicitud[campoPerfil];

  if (!perfil || typeof perfil !== "object" || !perfil._id) {
    return null;
  }

  return {
    id: String(solicitud._id),
    estado: solicitud.estado,
    fecha: solicitud.fecha || "",
    viajero: adaptarViajero(perfil)
  };
}

export async function obtenerRecibidas(perfilId) {
  const id = encodeURIComponent(perfilId);
  const datos = await consultarMatchesAPI(
    `/matches/recibidos/${id}`
  );

  return (datos.solicitudes || [])
    .filter((s) => s.estado === "pendiente")
    .map((s) => adaptarSolicitud(s, "perfilOrigen"))
    .filter(Boolean);
}

export async function obtenerEnviadas(perfilId) {
  const id = encodeURIComponent(perfilId);
  const datos = await consultarMatchesAPI(
    `/matches/enviados/${id}`
  );

  return (datos.solicitudes || [])
    .filter((s) => s.estado === "pendiente")
    .map((s) => adaptarSolicitud(s, "perfilDestino"))
    .filter(Boolean);
}

export async function responderSolicitud(solicitudId, estado) {
  if (!["confirmado", "rechazado"].includes(estado)) {
    throw new Error("Estado de solicitud no válido.");
  }

  return consultarMatchesAPI(
    `/matches/${encodeURIComponent(solicitudId)}/estado`,
    {
      method: "PUT",
      body: { estado }
    }
  );
}

export async function retirarSolicitud(solicitudId) {
  return consultarMatchesAPI(
    `/matches/enviados/${encodeURIComponent(solicitudId)}`,
    {
      method: "DELETE"
    }
  );
}
