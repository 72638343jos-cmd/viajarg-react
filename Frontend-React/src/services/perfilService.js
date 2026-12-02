import {
  obtenerSesion,
  guardarSesion
} from "./authService.js";

export async function guardarOnboarding(perfil, formulario) {
  const sesion = obtenerSesion();
  const perfilId = perfil?.id || perfil?._id;

  if (!sesion?.token || !perfilId) {
    throw new Error(
      "No se encontró una sesión válida. Volvé a iniciar sesión."
    );
  }

  const cuerpo = {
    fotoUrl: formulario.fotoUrl.trim(),
    telefono: formulario.telefono.trim(),
    fechaNacimiento: formulario.fechaNacimiento,
    genero: formulario.genero,
    empleo: formulario.empleo.trim(),
    ciudad: formulario.ciudad.trim(),
    provincia: formulario.provincia,
    idiomas: formulario.idiomas.trim(),
    hobbys: formulario.hobbys,
    galeriaFotos: formulario.galeriaFotos
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean),

    infoViaje: {
      fechaDesde: formulario.fechaDesde,
      fechaHasta: formulario.fechaHasta,
      presupuesto: formulario.presupuesto,
      modalidad: formulario.modalidad,
      destinos: formulario.destinos
    }
  };

  const respuesta = await fetch(
    `/api/perfiles/${encodeURIComponent(perfilId)}/onboarding`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sesion.token}`
      },
      body: JSON.stringify(cuerpo)
    }
  );

  const resultado = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      resultado?.mensaje ||
      resultado?.error ||
      "No se pudo guardar el onboarding."
    );
  }

  if (!resultado?.perfil?.onboardingCompleto) {
    throw new Error(
      "El servidor no confirmó que el onboarding se haya completado."
    );
  }

  const perfilActualizado = {
    ...perfil,
    ...resultado.perfil,
    id: resultado.perfil._id || perfilId,
    _id: resultado.perfil._id || perfilId,
    perfilCompleto: true,
    onboardingCompleto: true
  };

  // Conservar el JWT y actualizar los datos de sesión.
  guardarSesion(sesion.token, perfilActualizado);

  return perfilActualizado;
}
