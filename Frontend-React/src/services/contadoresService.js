import { obtenerSesion } from "./authService.js";
import { obtenerGuardados } from "./viajerosService.js";

async function consultar(ruta) {
  const token = obtenerSesion()?.token;

  if (!token) {
    throw new Error("La sesión no está disponible.");
  }

  const respuesta = await fetch(`/api${ruta}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      datos?.mensaje || "No se pudieron cargar los contadores."
    );
  }

  return datos;
}

export async function obtenerContadores(perfilId) {
  const id = encodeURIComponent(perfilId);

  const [activos, recibidos, guardados] = await Promise.all([
    consultar(`/matches/activos/${id}`),
    consultar(`/matches/recibidos/${id}`),
    obtenerGuardados(perfilId)
  ]);

  return {
    matches: Array.isArray(activos.matches)
      ? activos.matches.length : 0,
    solicitudes: Array.isArray(recibidos.solicitudes)
      ? recibidos.solicitudes.length : 0,
    guardados: guardados.length
  };
}
