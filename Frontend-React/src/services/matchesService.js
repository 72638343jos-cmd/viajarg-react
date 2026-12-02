import { obtenerSesion } from "./authService.js";
import { adaptarViajero } from "./viajerosService.js";

export async function consultarMatchesAPI(
  ruta,
  { method = "GET", body } = {}
) {
  const token = obtenerSesion()?.token;

  if (!token) {
    throw new Error("Tu sesión no está disponible. Iniciá sesión nuevamente.");
  }

  const respuesta = await fetch(`/api${ruta}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const error = new Error(
      datos?.mensaje || datos?.error || "No se pudo completar la consulta."
    );
    error.status = respuesta.status;
    throw error;
  }

  return datos;
}

export async function obtenerMatchesConfirmados(perfilId) {
  const id = encodeURIComponent(perfilId);

  const datos = await consultarMatchesAPI(
    `/matches/activos/${id}`
  );

  return (datos.matches || [])
    .filter((match) => match.estado === "confirmado")
    .map((match) => {
      const origen = match.perfilOrigen;
      const destino = match.perfilDestino;

      const idOrigen = String(origen?._id || origen || "");
      const otro = idOrigen === String(perfilId)
        ? destino
        : origen;

      if (!otro || typeof otro !== "object" || !otro._id) {
        return null;
      }

      const viajero = adaptarViajero(otro);

      // El backend solo devuelve este match cuando
      // está confirmado y pertenece al usuario autenticado.
      const telefono =
        typeof otro.atributos?.telefono === "string"
          ? otro.atributos.telefono.trim()
          : "";

      const afinidadServidor =
        typeof otro.compatibilidad === "number"
          ? otro.compatibilidad
          : typeof match.compatibilidad === "number"
            ? match.compatibilidad
            : null;

      return {
        id: String(match._id),
        fecha: match.fecha,
        viajero,
        telefono,
        compatibilidad: afinidadServidor
      };
    })
    .filter(Boolean);
}


export async function cancelarMatchConfirmado(matchId) {
  return consultarMatchesAPI(
    `/matches/activos/${encodeURIComponent(matchId)}`,
    { method: "DELETE" }
  );
}
