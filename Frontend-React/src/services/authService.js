const TOKEN_KEY = "viajarg_token";
const PERFIL_KEY = "viajarg_perfil";

async function solicitar(ruta, datos) {
  const respuesta = await fetch(`/api${ruta}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(datos)
  });

  const resultado = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    const mensaje =
      resultado?.mensaje ||
      resultado?.error ||
      "No se pudo completar la solicitud.";

    const error = new Error(
      typeof mensaje === "string" ? mensaje : "Error de solicitud."
    );
    error.status = respuesta.status;
    throw error;
  }

  return resultado;
}

function generarUsuario(email) {
  const base = (email.split("@")[0] || "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "");

  return base || `user${Date.now()}`;
}

export function guardarSesion(token, perfil) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(PERFIL_KEY, JSON.stringify(perfil));
}

export function obtenerSesion() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const perfil = JSON.parse(localStorage.getItem(PERFIL_KEY));

    return token && perfil ? { token, perfil } : null;
  } catch {
    return null;
  }
}

export function cerrarSesion() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(PERFIL_KEY);
}

export async function iniciarSesion(email, password) {
  const resultado = await solicitar("/auth/login", {
    email,
    password
  });

  if (!resultado?.token || !resultado?.perfil) {
    throw new Error("La respuesta del servidor está incompleta.");
  }

  guardarSesion(resultado.token, resultado.perfil);
  return resultado.perfil;
}

export async function registrarUsuario(datos) {
  const nombreCompleto = [
    datos.nombre.trim(),
    datos.apellido.trim()
  ].filter(Boolean).join(" ");

  await solicitar("/perfiles", {
    nombre: nombreCompleto,
    usuario: generarUsuario(datos.email),
    email: datos.email,
    password: datos.password,
    fotoUrl: ""
  });

  // Igual que ViajARG original:
  // después de registrar, iniciar sesión.
  return iniciarSesion(datos.email, datos.password);
}
