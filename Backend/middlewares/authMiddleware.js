
import jwt from "jsonwebtoken";

export function verificarToken(req, res, next) {
  // Obtener el token enviado por el frontend
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      mensaje: "Debes iniciar sesión"
    });
  }

  const token = authorization.split(" ")[1];

  try {
    // Comprobar que el token sea válido
    const datos = jwt.verify(token, process.env.JWT_SECRET);

    // Guardar el ID de la viajera autenticada
    req.perfilId = datos.perfilId;

    // Permitir que la petición continúe
    next();

  } catch (error) {
    return res.status(401).json({
      mensaje: "Token inválido o vencido"
    });
  }
}
