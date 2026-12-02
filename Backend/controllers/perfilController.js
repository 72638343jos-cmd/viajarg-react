
import { calcularCompatibilidad } from "../utils/compatibilidad.js";
import { prepararPerfilPublico } from "../utils/privacidadPerfil.js";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import Perfil from "../models/Perfil.js";
import Match from "../models/Match.js";

// ========================================
// 1. REGISTRAR UNA NUEVA VIAJERA
// ========================================

export async function registrarPerfil(req, res) {
  try {
    const { nombre, usuario, email, password, fotoUrl } = req.body;

    // Validar campos obligatorios
    if (
      typeof nombre !== "string" || !nombre.trim() ||
      typeof usuario !== "string" || !usuario.trim() ||
      typeof email !== "string" || !email.trim() ||
      typeof password !== "string" || !password
    ) {
      return res.status(400).json({
        mensaje: "Faltan datos obligatorios"
      });
    }

    // Normalizar datos
    const usuarioLimpio = usuario.trim().toLowerCase();
    const emailLimpio = email.trim().toLowerCase();

    // Comprobar que el usuario no exista
    const existe = await Perfil.findOne({
      usuario: usuarioLimpio
    });

    if (existe) {
      return res.status(409).json({
        mensaje: "El nombre de usuario ya está registrado"
      });
    }

    // Cifrar contraseña
    const passwordHash = await bcrypt.hash(password, 10);

    // Registrar en MongoDB Atlas
    const nuevoPerfil = await Perfil.create({
      nombre: nombre.trim(),
      usuario: usuarioLimpio,
      email: emailLimpio,
      password: passwordHash,
      fotoUrl: typeof fotoUrl === "string" ? fotoUrl.trim() : ""
    });

    return res.status(201).json({
      mensaje: "Perfil registrado correctamente",
      perfil: {
        _id: nuevoPerfil._id,
        nombre: nuevoPerfil.nombre,
        usuario: nuevoPerfil.usuario,
        email: nuevoPerfil.email,
        fotoUrl: nuevoPerfil.fotoUrl,
        onboardingCompleto: nuevoPerfil.onboardingCompleto
      }
    });

  } catch (error) {

    // Detectar registros duplicados
    if (error.code === 11000) {
      const campoDuplicado = Object.keys(
        error.keyPattern || error.keyValue || {}
      )[0];

      if (campoDuplicado === "email") {
        return res.status(409).json({
          mensaje: "El correo electrónico ya está registrado"
        });
      }

      if (campoDuplicado === "usuario") {
        return res.status(409).json({
          mensaje: "El nombre de usuario ya está registrado"
        });
      }

      return res.status(409).json({
        mensaje: "El correo o nombre de usuario ya está registrado"
      });
    }

    console.error("Error al registrar perfil:", error.message);

    return res.status(500).json({
      mensaje: "Error interno al registrar el perfil"
    });
  }
}

// ========================================
// 2. GUARDAR ONBOARDING Y ACTUALIZAR PERFIL
// ========================================

// Equivalencias de presupuesto para el algoritmo
const PRESUPUESTO_A_NUMERO = {
  mochilero: 30000,
  moderado: 60000,
  confort: 100000,
  alto: 150000
};

// Campos adicionales utilizados por el frontend
const CAMPOS_EXTRA = [
  "edad",
  "hobbys",
  "bio",
  "telefono",
  "genero",
  "ciudad",
  "provincia",
  "empleo",
  "idiomas",
  "galeriaFotos",
  "viajesRealizados",
  "fechaNacimiento"
];

export async function guardarOnboarding(req, res) {
  try {
    const { id } = req.params;

    // 1. Validar identificador
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "El identificador del perfil no es válido"
      });
    }

    // 2. Verificar que sea el propietario
    if (req.perfilId !== id) {
      return res.status(403).json({
        mensaje: "No puedes modificar otro perfil"
      });
    }

    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        mensaje: "Los datos del perfil no son válidos"
      });
    }

    // 3. Recuperar información existente
    const perfilExistente = await Perfil.findById(id);

    if (!perfilExistente) {
      return res.status(404).json({
        mensaje: "Perfil no encontrado"
      });
    }

    // Conservar atributos anteriores
    const atributosAnteriores = perfilExistente.atributos || {};

    // Aceptar datos planos o dentro de infoViaje
    const info = (
      body.infoViaje &&
      typeof body.infoViaje === "object" &&
      !Array.isArray(body.infoViaje)
    ) ? body.infoViaje : body;

    // ========================================
    // 4. DESTINOS
    // ========================================

    const destino =
      info.destino ??
      (Array.isArray(info.destinos) ? info.destinos[0] : undefined) ??
      atributosAnteriores.destino ??
      (Array.isArray(atributosAnteriores.destinos)
        ? atributosAnteriores.destinos[0]
        : undefined);

    const destinos = Array.isArray(info.destinos)
      ? info.destinos
      : typeof info.destino === "string"
        ? [info.destino]
        : Array.isArray(atributosAnteriores.destinos)
          ? atributosAnteriores.destinos
          : destino ? [destino] : [];

    // ========================================
    // 5. MODALIDAD DE VIAJE
    // ========================================

    const estiloViaje =
      info.estiloViaje ??
      info.modalidad ??
      atributosAnteriores.estiloViaje ??
      atributosAnteriores.modalidad;

    const modalidad =
      info.modalidad ??
      info.estiloViaje ??
      atributosAnteriores.modalidad ??
      estiloViaje;

    // ========================================
    // 6. FECHAS DE VIAJE
    // ========================================

    const fechaInicio =
      info.fechaInicio ??
      info.fechaDesde ??
      atributosAnteriores.fechaInicio ??
      atributosAnteriores.fechaDesde;

    const fechaFin =
      info.fechaFin ??
      info.fechaHasta ??
      atributosAnteriores.fechaFin ??
      atributosAnteriores.fechaHasta;

    // ========================================
    // 7. PRESUPUESTO
    // ========================================

    let presupuestoNumero;

    let presupuestoCategoria =
      info.presupuestoCategoria ??
      atributosAnteriores.presupuestoCategoria ??
      null;

    if (typeof info.presupuesto === "number") {

      presupuestoNumero = info.presupuesto;

    } else if (typeof info.presupuesto === "string") {

      presupuestoCategoria = info.presupuesto;

      presupuestoNumero =
        PRESUPUESTO_A_NUMERO[
          info.presupuesto.toLowerCase()
        ] ?? null;

    } else if (
      typeof info.presupuestoCategoria === "string"
    ) {

      presupuestoNumero =
        PRESUPUESTO_A_NUMERO[
          info.presupuestoCategoria.toLowerCase()
        ] ?? null;

    } else if (
      info.presupuesto === undefined ||
      info.presupuesto === null
    ) {

      // Conservar presupuesto anterior
      if (typeof atributosAnteriores.presupuesto === "number") {
        presupuestoNumero = atributosAnteriores.presupuesto;

      } else if (
        typeof atributosAnteriores.presupuesto === "string"
      ) {

        presupuestoNumero =
          PRESUPUESTO_A_NUMERO[
            atributosAnteriores.presupuesto.toLowerCase()
          ] ?? null;
      }
    }

    // ========================================
    // 8. VALIDAR DATOS OBLIGATORIOS
    // ========================================

    if (
      typeof destino !== "string" || !destino.trim() ||
      !Array.isArray(destinos) || destinos.length === 0 ||
      destinos.some(d => typeof d !== "string" || !d.trim()) ||
      typeof estiloViaje !== "string" || !estiloViaje.trim() ||
      typeof presupuestoNumero !== "number" ||
      !Number.isFinite(presupuestoNumero) ||
      presupuestoNumero <= 0 ||
      typeof fechaInicio !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(fechaInicio) ||
      typeof fechaFin !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(fechaFin)
    ) {
      return res.status(400).json({
        mensaje: "Completa correctamente tus preferencias de viaje"
      });
    }

    // ========================================
    // 9. VALIDAR FECHAS
    // ========================================

    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    if (
      Number.isNaN(inicio.getTime()) ||
      Number.isNaN(fin.getTime()) ||
      inicio > fin ||
      inicio.toISOString().slice(0, 10) !== fechaInicio ||
      fin.toISOString().slice(0, 10) !== fechaFin
    ) {
      return res.status(400).json({
        mensaje: "Las fechas del viaje no son válidas"
      });
    }

    // ========================================
    // 10. CONSERVAR Y ACTUALIZAR ATRIBUTOS
    // ========================================

    const atributos = {

      // Mantener información anterior
      ...atributosAnteriores,

      // Datos utilizados por el algoritmo
      destino,
      estiloViaje,
      presupuesto: presupuestoNumero,
      fechaInicio,
      fechaFin,

      // Datos utilizados por el frontend
      destinos,
      modalidad,
      presupuestoCategoria,
      fechaDesde: fechaInicio,
      fechaHasta: fechaFin
    };

    // Actualizar solo los campos adicionales enviados
    for (const campo of CAMPOS_EXTRA) {
      const valor =
        body[campo] !== undefined
          ? body[campo]
          : info[campo];

      if (valor !== undefined) {
        atributos[campo] = valor;
      }
    }

    // ========================================
    // 11. ACTUALIZAR EN MONGODB ATLAS
    // ========================================

    const update = {
      atributos,
      onboardingCompleto: true
    };

    // Actualizar foto solo si fue enviada
    if (typeof body.fotoUrl === "string") {
      update.fotoUrl = body.fotoUrl.trim();
    }

    const perfilActualizado = await Perfil.findByIdAndUpdate(
      id,
      update,
      {
        new: true,
        runValidators: true
      }
    );

    if (!perfilActualizado) {
      return res.status(404).json({
        mensaje: "Perfil no encontrado"
      });
    }

    // Devolver la información al propietario
    return res.status(200).json({
      mensaje: "Onboarding completado correctamente",
      perfil: {
        _id: perfilActualizado._id,
        nombre: perfilActualizado.nombre,
        usuario: perfilActualizado.usuario,
        fotoUrl: perfilActualizado.fotoUrl,
        onboardingCompleto: perfilActualizado.onboardingCompleto,
        atributos: perfilActualizado.atributos
      }
    });

  } catch (error) {

    console.error("Error en onboarding:", error.message);

    return res.status(500).json({
      mensaje: "Error interno al guardar el onboarding"
    });
  }
}

// ========================================
// 3. LISTAR VIAJERAS SEGÚN COMPATIBILIDAD
// ========================================

export async function listarPerfiles(req, res) {
  try {
    const { perfilId } = req.query;

    // 1. Validar identificador
    if (!perfilId || !mongoose.isValidObjectId(perfilId)) {
      return res.status(400).json({
        mensaje: "Debes indicar un perfilId válido"
      });
    }

    // 2. Verificar usuario autenticado
    if (req.perfilId !== perfilId) {
      return res.status(403).json({
        mensaje: "No puedes consultar el feed de otro perfil"
      });
    }

    // 3. Buscar perfil actual
    const miPerfil = await Perfil.findById(perfilId);

    if (!miPerfil) {
      return res.status(404).json({
        mensaje: "Perfil no encontrado"
      });
    }

    // 4. Exigir onboarding completo
    if (!miPerfil.onboardingCompleto) {
      return res.status(403).json({
        mensaje: "Debes completar tu onboarding primero"
      });
    }

    // 5. Buscar solicitudes y matches existentes
    const matches = await Match.find({
      $or: [
        { perfilOrigen: perfilId },
        { perfilDestino: perfilId }
      ]
    }).select("perfilOrigen perfilDestino");

    // 6. Excluir perfiles con solicitudes existentes
    const idsExcluidos = new Set([String(perfilId)]);

    for (const match of matches) {
      const origen = String(match.perfilOrigen);
      const destino = String(match.perfilDestino);

      const otro = origen === String(perfilId)
        ? destino
        : origen;

      idsExcluidos.add(otro);
    }

    // 7. Obtener perfiles disponibles
    const perfiles = await Perfil.find({
      _id: {
        $nin: Array.from(idsExcluidos)
      },
      onboardingCompleto: true
    }).select(
      "nombre usuario fotoUrl atributos onboardingCompleto"
    );

    // 8. Calcular compatibilidad y proteger datos
    const perfilesCompatibles = perfiles.map((perfil) => {

      const porcentaje = calcularCompatibilidad(
        miPerfil.atributos,
        perfil.atributos
      );

      // Preparar una respuesta sin teléfono
      const perfilSeguro = prepararPerfilPublico({
        _id: perfil._id,
        nombre: perfil.nombre,
        usuario: perfil.usuario,
        fotoUrl: perfil.fotoUrl,
        onboardingCompleto: perfil.onboardingCompleto,
        atributos: perfil.atributos,
        compatibilidad: porcentaje
      });

      return perfilSeguro;
    });

    // 9. Ordenar por porcentaje
    perfilesCompatibles.sort(
      (a, b) => b.compatibilidad - a.compatibilidad
    );

    // 10. Enviar resultados
    return res.status(200).json({
      mensaje: "Perfiles obtenidos correctamente",
      perfiles: perfilesCompatibles
    });

  } catch (error) {

    console.error("Error al listar perfiles:", error.message);

    return res.status(500).json({
      mensaje: "Error interno al obtener los perfiles"
    });
  }
}

// ========================================
// 4. CONSULTAR UN PERFIL POR SU ID
// ========================================

export async function obtenerPerfil(req, res) {
  try {
    const { id } = req.params;

    // 1. Validar identificador
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "El ID del perfil no es válido"
      });
    }

    // 2. Buscar al usuario autenticado
    const miPerfil = await Perfil.findById(req.perfilId);

    if (!miPerfil) {
      return res.status(404).json({
        mensaje: "Tu perfil no fue encontrado"
      });
    }

    // 3. Exigir onboarding para consultar otros perfiles
    if (
      req.perfilId !== id &&
      !miPerfil.onboardingCompleto
    ) {
      return res.status(403).json({
        mensaje: "Debes completar tu onboarding primero"
      });
    }

    // 4. Obtener perfil solicitado
    const perfil = await Perfil.findById(id).select(
      "nombre usuario fotoUrl atributos onboardingCompleto"
    );

    if (
      !perfil ||
      (req.perfilId !== id && !perfil.onboardingCompleto)
    ) {
      return res.status(404).json({
        mensaje: "Perfil no encontrado"
      });
    }

    // ========================================
    // 5. VERIFICAR PRIVACIDAD
    // ========================================

    // Comprobar si se consulta el perfil propio
    const esPropietaria = req.perfilId === id;

    let puedeVerTelefono = esPropietaria;

    // Si consulta a otra persona, verificar
    // que exista un match confirmado entre ambas.
    if (!esPropietaria) {
      const matchConfirmado = await Match.exists({
        estado: "confirmado",
        $or: [
          {
            perfilOrigen: req.perfilId,
            perfilDestino: id
          },
          {
            perfilOrigen: id,
            perfilDestino: req.perfilId
          }
        ]
      });

      puedeVerTelefono = Boolean(matchConfirmado);
    }

    // Preparar respuesta segura.
    // Se elimina el teléfono cuando no hay permiso.
    const perfilSeguro = prepararPerfilPublico(
      perfil,
      puedeVerTelefono
    );

    // ========================================
    // 6. DEVOLVER EL PERFIL
    // ========================================

    return res.status(200).json({
      mensaje: "Perfil obtenido correctamente",
      perfil: perfilSeguro
    });

  } catch (error) {

    console.error("Error al obtener perfil:", error.message);

    return res.status(500).json({
      mensaje: "Error interno al obtener el perfil"
    });
  }
}
