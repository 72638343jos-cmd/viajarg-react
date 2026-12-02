
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Perfil from "../models/Perfil.js";

// Iniciar sesión
export async function iniciarSesion(req, res) {
  try {
    const { email, password } = req.body;

    // 1. Validar los datos recibidos
    if (
      typeof email !== "string" || !email.trim() ||
      typeof password !== "string" || !password
    ) {
      return res.status(400).json({
        mensaje: "Email y contraseña son obligatorios"
      });
    }

    // 2. Buscar al usuario en MongoDB Atlas
    const perfil = await Perfil.findOne({
      email: email.trim().toLowerCase()
    });

    if (!perfil) {
      return res.status(401).json({
        mensaje: "Credenciales incorrectas"
      });
    }

    // 3. Verificar la contraseña con bcrypt
    const passwordCorrecta = await bcrypt.compare(
      password,
      perfil.password
    );

    if (!passwordCorrecta) {
      return res.status(401).json({
        mensaje: "Credenciales incorrectas"
      });
    }

    // 4. Generar el token JWT
    const token = jwt.sign(
      { perfilId: perfil._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    // 5. Devolver los datos necesarios al frontend
    return res.status(200).json({
      mensaje: "Inicio de sesión exitoso",
      token,
      perfil: {
        _id: perfil._id,
        nombre: perfil.nombre,
        usuario: perfil.usuario,
        email: perfil.email,
        fotoUrl: perfil.fotoUrl,
        onboardingCompleto: perfil.onboardingCompleto,
        atributos: perfil.atributos ?? {}
      }
    });

  } catch (error) {
    console.error("Error en login:", error.message);

    return res.status(500).json({
      mensaje: "Error interno al iniciar sesión"
    });
  }
}