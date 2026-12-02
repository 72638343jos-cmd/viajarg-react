import { obtenerSesion, guardarSesion } from "./authService.js";

async function peticionPerfil(ruta, opciones = {}) {
  const sesion = obtenerSesion();

  if (!sesion?.token) {
    throw new Error("Tu sesión expiró. Volvé a iniciar sesión.");
  }

  const respuesta = await fetch(`/api${ruta}`, {
    ...opciones,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sesion.token}`
    }
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      datos?.mensaje || datos?.error || "No se pudo consultar el perfil."
    );
  }

  return datos;
}

export async function obtenerMiPerfil(perfilId) {
  const resultado = await peticionPerfil(
    `/perfiles/${encodeURIComponent(perfilId)}`
  );

  if (!resultado?.perfil?.atributos) {
    throw new Error("El backend devolvió un perfil incompleto.");
  }

  return resultado.perfil;
}

export function prepararFormulario(perfil) {
  const at = perfil.atributos || {};

  return {
    fotoUrl: perfil.fotoUrl || "",
    telefono: at.telefono || "",
    ciudad: at.ciudad || "",
    provincia: at.provincia || "",
    empleo: at.empleo || "",
    idiomas: at.idiomas || "",
    hobbys: Array.isArray(at.hobbys) ? [...at.hobbys] : [],
    galeriaFotos: Array.isArray(at.galeriaFotos)
      ? at.galeriaFotos.join(", ")
      : "",
    viajesRealizados: at.viajesRealizados || "",
    fechaDesde: at.fechaDesde || at.fechaInicio || "",
    fechaHasta: at.fechaHasta || at.fechaFin || "",

    // Los presupuestos numéricos históricos se mantienen
    // sin convertirlos arbitrariamente a otra categoría.
    presupuesto: at.presupuestoCategoria ||
      (typeof at.presupuesto === "number"
        ? "__importe_original__"
        : ""),

    modalidad: at.modalidad || at.estiloViaje || "",
    destinos: Array.isArray(at.destinos) && at.destinos.length
      ? [...at.destinos]
      : at.destino ? [at.destino] : []
  };
}

export async function actualizarMiPerfil(
  perfilActual,
  formulario,
  perfilSesion
) {
  const id = perfilActual._id;
  const at = perfilActual.atributos || {};

  const presupuesto =
    formulario.presupuesto === "__importe_original__"
      ? at.presupuesto
      : formulario.presupuesto;

  const cuerpo = {
    fotoUrl: formulario.fotoUrl.trim(),
    telefono: formulario.telefono.trim(),
    ciudad: formulario.ciudad.trim(),
    provincia: formulario.provincia,
    empleo: formulario.empleo.trim(),
    idiomas: formulario.idiomas.trim(),
    hobbys: formulario.hobbys,
    galeriaFotos: formulario.galeriaFotos
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean),
    viajesRealizados: formulario.viajesRealizados.trim(),

    // Conservar expresamente estos datos existentes.
    ...(at.fechaNacimiento !== undefined && {
      fechaNacimiento: at.fechaNacimiento
    }),
    ...(at.genero !== undefined && {
      genero: at.genero
    }),

    infoViaje: {
      fechaDesde: formulario.fechaDesde,
      fechaHasta: formulario.fechaHasta,
      presupuesto,
      modalidad: formulario.modalidad,
      destinos: formulario.destinos
    }
  };

  const resultado = await peticionPerfil(
    `/perfiles/${encodeURIComponent(id)}/onboarding`,
    {
      method: "PUT",
      body: JSON.stringify(cuerpo)
    }
  );

  if (!resultado?.perfil?.onboardingCompleto) {
    throw new Error("No se confirmó la actualización del perfil.");
  }

  const actualizado = resultado.perfil;

  const sesion = obtenerSesion();

  const nuevaSesion = {
    ...perfilSesion,
    ...actualizado,
    id: String(actualizado._id || id),
    _id: String(actualizado._id || id),
    atributos: {
      ...(perfilActual.atributos || {}),
      ...(actualizado.atributos || {})
    },
    onboardingCompleto: true,
    perfilCompleto: true
  };

  guardarSesion(sesion.token, nuevaSesion);

  return nuevaSesion;
}
