import { obtenerSesion } from "./authService.js";

async function solicitarAPI(ruta, { method = "GET", body } = {}) {
  const token = obtenerSesion()?.token;

  if (!token) {
    throw new Error("La sesión expiró. Volvé a iniciar sesión.");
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
      datos?.mensaje || datos?.error || "Error al consultar la API."
    );
    error.status = respuesta.status;
    throw error;
  }

  return datos;
}

function calcularEdad(fecha) {
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return null;
  }

  const nacimiento = new Date(`${fecha}T12:00:00`);
  if (Number.isNaN(nacimiento.getTime())) return null;

  const hoy = new Date();
  let edad = hoy.getFullYear() - nacimiento.getFullYear();

  if (
    hoy.getMonth() < nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() &&
      hoy.getDate() < nacimiento.getDate())
  ) {
    edad--;
  }

  return edad >= 18 && edad <= 120 ? edad : null;
}

export function adaptarViajero(perfil = {}) {
  const at = perfil.atributos || {};
  const edadRegistrada = Number(at.edad);

  const edad =
    Number.isInteger(edadRegistrada) &&
    edadRegistrada >= 18 &&
    edadRegistrada <= 120
      ? edadRegistrada
      : calcularEdad(at.fechaNacimiento);

  const destinos =
    Array.isArray(at.destinos) && at.destinos.length
      ? at.destinos
      : at.destino ? [at.destino] : [];

  return {
    id: String(perfil._id || perfil.id || ""),
    nombre: perfil.nombre || "",
    fotoUrl: perfil.fotoUrl || "",
    edad,
    genero: at.genero || "no_especificado",
    ciudad: at.ciudad || "",
    provincia: at.provincia || "",
    empleo: at.empleo || "",
    idiomas: at.idiomas || "",
    bio: at.bio || "",
    hobbys: Array.isArray(at.hobbys) ? at.hobbys : [],
    galeriaFotos: Array.isArray(at.galeriaFotos)
      ? at.galeriaFotos : [],
    infoViaje: {
      destinos,
      fechaDesde: at.fechaDesde || at.fechaInicio || "",
      fechaHasta: at.fechaHasta || at.fechaFin || "",
      modalidad: at.modalidad || at.estiloViaje || "A definir",
      presupuesto: at.presupuestoCategoria ||
        (typeof at.presupuesto === "number"
          ? `$${at.presupuesto.toLocaleString("es-AR")}`
          : "A definir"),
      presupuestoSinCategoria:
        !at.presupuestoCategoria &&
        typeof at.presupuesto === "number" &&
        Number.isFinite(at.presupuesto)
    },
    compatibilidad: Math.max(
      0,
      Math.min(100, Number(perfil.compatibilidad) || 0)
    )
  };

  // El teléfono no se incluye en los datos del feed.
}

export async function obtenerViajeros(perfilId) {
  const data = await solicitarAPI(
    `/perfiles?perfilId=${encodeURIComponent(perfilId)}`
  );

  return (data.perfiles || []).map(adaptarViajero);
}

export async function obtenerGuardados(perfilId) {
  const data = await solicitarAPI(
    `/matches/guardados/${encodeURIComponent(perfilId)}`
  );

  return (data.guardados || []).map(adaptarViajero);
}

export async function alternarGuardado(perfilDestino) {
  return solicitarAPI("/matches/guardados", {
    method: "POST",
    body: { perfilDestino }
  });
}

export async function enviarSolicitud(perfilDestino) {
  return solicitarAPI("/matches", {
    method: "POST",
    body: { perfilDestino }
  });
}
