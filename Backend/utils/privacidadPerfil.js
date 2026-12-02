
// ========================================
// VIAJARG - PRIVACIDAD DE PERFILES
// ========================================

// Preparar los datos de un perfil para
// enviarlos al frontend.
//
// Si no existe permiso para ver el teléfono,
// se elimina de la respuesta.
//
// No modifica los datos guardados en MongoDB.

export function prepararPerfilPublico(
  perfil,
  puedeVerTelefono = false
) {
  if (!perfil) {
    return null;
  }

  // Convertir el documento Mongoose
  // en un objeto JavaScript independiente.
  const perfilSeguro =
    typeof perfil.toObject === "function"
      ? perfil.toObject()
      : { ...perfil };

  // No devolver información de autenticación.
  delete perfilSeguro.password;
  delete perfilSeguro.email;

  // Copiar los atributos para no modificar
  // accidentalmente el objeto original.
  perfilSeguro.atributos = {
    ...(perfilSeguro.atributos || {})
  };

  // Ocultar teléfono cuando no existe permiso.
  if (!puedeVerTelefono) {
    delete perfilSeguro.atributos.telefono;
  }

  return perfilSeguro;
}
