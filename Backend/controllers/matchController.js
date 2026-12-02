
import mongoose from "mongoose";
import Match from "../models/Match.js";
import Perfil from "../models/Perfil.js";
import { calcularCompatibilidad } from "../utils/compatibilidad.js";

import {
  prepararPerfilPublico
} from "../utils/privacidadPerfil.js";

// ========================================
// 1. ENVIAR SOLICITUD DE MATCH
// ========================================


// Añade la compatibilidad calculada en el servidor
// y respeta la privacidad del perfil.
function perfilConCompatibilidad(
  perfil,
  misAtributos,
  puedeVerTelefono = false
) {
  const seguro = prepararPerfilPublico(
    perfil,
    puedeVerTelefono
  );

  if (!seguro) return null;

  seguro.compatibilidad = calcularCompatibilidad(
    misAtributos || {},
    seguro.atributos || {}
  );

  return seguro;
}

export async function enviarSolicitud(req, res) {
  try {
    const perfilOrigen = req.perfilId;
    const { perfilDestino } = req.body;

    if (
      typeof perfilDestino !== "string" ||
      !mongoose.isValidObjectId(perfilDestino)
    ) {
      return res.status(400).json({
        mensaje: "Debes indicar un perfilDestino válido"
      });
    }

    if (perfilOrigen === perfilDestino) {
      return res.status(400).json({
        mensaje: "No puedes enviarte una solicitud a ti misma"
      });
    }

    const origen = await Perfil.findById(perfilOrigen);
    const destino = await Perfil.findById(perfilDestino);

    if (!origen || !destino) {
      return res.status(404).json({
        mensaje: "Uno de los perfiles no existe"
      });
    }

    if (
      !origen.onboardingCompleto ||
      !destino.onboardingCompleto
    ) {
      return res.status(403).json({
        mensaje: "Ambas viajeras deben completar su onboarding"
      });
    }

    const solicitudExistente = await Match.findOne({
      $or: [
        { perfilOrigen, perfilDestino },
        {
          perfilOrigen: perfilDestino,
          perfilDestino: perfilOrigen
        }
      ]
    });

    if (solicitudExistente) {
      return res.status(409).json({
        mensaje: "Ya existe una solicitud entre estas viajeras"
      });
    }

    const nuevoMatch = await Match.create({
      perfilOrigen,
      perfilDestino,
      estado: "pendiente"
    });

    return res.status(201).json({
      mensaje: "Solicitud de match enviada correctamente",
      match: {
        _id: nuevoMatch._id,
        perfilOrigen: nuevoMatch.perfilOrigen,
        perfilDestino: nuevoMatch.perfilDestino,
        estado: nuevoMatch.estado,
        fecha: nuevoMatch.fecha
      }
    });

  } catch (error) {
    console.error("Error al enviar solicitud:", error.message);

    return res.status(500).json({
      mensaje: "Error interno al enviar la solicitud"
    });
  }
}

// ========================================
// 2. VER SOLICITUDES RECIBIDAS
// ========================================

export async function verSolicitudesRecibidas(req, res) {
  try {
    const { perfilId } = req.params;

    if (!mongoose.isValidObjectId(perfilId)) {
      return res.status(400).json({
        mensaje: "El perfilId no es válido"
      });
    }

    if (req.perfilId !== perfilId) {
      return res.status(403).json({
        mensaje: "No puedes ver las solicitudes de otra viajera"
      });
    }


    const miPerfil = await Perfil.findById(
      req.perfilId
    ).select("atributos");

    if (!miPerfil) {
      return res.status(404).json({
        mensaje: "Perfil autenticado no encontrado"
      });
    }

    const solicitudes = await Match.find({
      perfilDestino: perfilId,
      estado: "pendiente"
    })
      .populate(
        "perfilOrigen",
        "nombre usuario fotoUrl atributos"
      )
      .sort({ fecha: -1 });

    // Ocultar teléfono del perfil que envió
    // una solicitud todavía pendiente.
    const solicitudesSeguras = solicitudes.map((solicitud) => {
      const datos = solicitud.toObject();

      datos.perfilOrigen = perfilConCompatibilidad(solicitud.perfilOrigen, miPerfil.atributos, false);

      return datos;
    });

    return res.status(200).json({
      mensaje: "Solicitudes recibidas correctamente",
      solicitudes: solicitudesSeguras
    });

  } catch (error) {
    console.error(
      "Error al obtener solicitudes:",
      error.message
    );

    return res.status(500).json({
      mensaje: "Error interno al obtener las solicitudes"
    });
  }
}

// ========================================
// 3. ACEPTAR O RECHAZAR UNA SOLICITUD
// ========================================

export async function cambiarEstadoMatch(req, res) {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "El ID de la solicitud no es válido"
      });
    }

    if (!["confirmado", "rechazado"].includes(estado)) {
      return res.status(400).json({
        mensaje: "El estado debe ser confirmado o rechazado"
      });
    }

    const solicitud = await Match.findById(id);

    if (!solicitud) {
      return res.status(404).json({
        mensaje: "Solicitud no encontrada"
      });
    }

    // Solo quien recibió la solicitud puede responder.
    if (
      solicitud.perfilDestino.toString() !== req.perfilId
    ) {
      return res.status(403).json({
        mensaje: "No puedes responder esta solicitud"
      });
    }

    if (solicitud.estado !== "pendiente") {
      return res.status(409).json({
        mensaje: "Esta solicitud ya fue respondida"
      });
    }

    // Actualización condicionada para evitar
    // responder dos veces la misma solicitud.
    const solicitudActualizada = await Match.findOneAndUpdate(
      {
        _id: id,
        perfilDestino: req.perfilId,
        estado: "pendiente"
      },
      {
        $set: { estado }
      },
      {
        new: true
      }
    );

    if (!solicitudActualizada) {
      return res.status(409).json({
        mensaje: "Esta solicitud ya fue respondida"
      });
    }

    return res.status(200).json({
      mensaje:
        estado === "confirmado"
          ? "Solicitud aceptada correctamente"
          : "Solicitud rechazada correctamente",

      match: {
        _id: solicitudActualizada._id,
        perfilOrigen: solicitudActualizada.perfilOrigen,
        perfilDestino: solicitudActualizada.perfilDestino,
        estado: solicitudActualizada.estado
      }
    });

  } catch (error) {
    console.error(
      "Error al cambiar estado:",
      error.message
    );

    return res.status(500).json({
      mensaje: "Error interno al responder la solicitud"
    });
  }
}

// ========================================
// 4. VER MATCHES CONFIRMADOS
// ========================================

export async function verMatchesActivos(req, res) {
  try {
    const { perfilId } = req.params;

    if (!mongoose.isValidObjectId(perfilId)) {
      return res.status(400).json({
        mensaje: "El perfilId no es válido"
      });
    }

    if (req.perfilId !== perfilId) {
      return res.status(403).json({
        mensaje: "No puedes consultar los matches de otra viajera"
      });
    }


    const miPerfil = await Perfil.findById(
      req.perfilId
    ).select("atributos");

    if (!miPerfil) {
      return res.status(404).json({
        mensaje: "Perfil autenticado no encontrado"
      });
    }

    const matches = await Match.find({
      estado: "confirmado",
      $or: [
        { perfilOrigen: perfilId },
        { perfilDestino: perfilId }
      ]
    })
      .populate(
        "perfilOrigen",
        "nombre usuario fotoUrl atributos"
      )
      .populate(
        "perfilDestino",
        "nombre usuario fotoUrl atributos"
      )
      .sort({ fecha: -1 });

    // Solo en matches confirmados pueden
    // compartirse los teléfonos de ambos perfiles.
    const matchesSeguros = matches.map((match) => {
      const datos = match.toObject();

      datos.perfilOrigen = perfilConCompatibilidad(match.perfilOrigen, miPerfil.atributos, true);

      datos.perfilDestino = perfilConCompatibilidad(match.perfilDestino, miPerfil.atributos, true);

      return datos;
    });

    return res.status(200).json({
      mensaje: "Matches activos obtenidos correctamente",
      matches: matchesSeguros
    });

  } catch (error) {
    console.error(
      "Error al obtener matches:",
      error.message
    );

    return res.status(500).json({
      mensaje: "Error interno al obtener los matches"
    });
  }
}

// ========================================
// 5. GUARDAR O QUITAR UN PERFIL
// ========================================

export async function toggleGuardado(req, res) {
  try {
    const { perfilDestino } = req.body;
    const perfilId = req.perfilId;

    if (!mongoose.isValidObjectId(perfilDestino)) {
      return res.status(400).json({
        mensaje: "El perfilDestino no es válido"
      });
    }

    if (String(perfilDestino) === String(perfilId)) {
      return res.status(400).json({
        mensaje: "No podés guardarte a vos misma"
      });
    }

    const perfilDestinoExiste = await Perfil.findById(
      perfilDestino,
      "_id"
    );

    if (!perfilDestinoExiste) {
      return res.status(404).json({
        mensaje: "El perfil destino no existe"
      });
    }

    const perfil = await Perfil.findById(perfilId);

    if (!perfil) {
      return res.status(404).json({
        mensaje: "Perfil autenticado no encontrado"
      });
    }

    const guardados = perfil.guardados || [];

    const yaGuardado = guardados.some(
      (id) => String(id) === String(perfilDestino)
    );

    if (yaGuardado) {
      perfil.guardados = guardados.filter(
        (id) => String(id) !== String(perfilDestino)
      );
    } else {
      perfil.guardados = [
        ...guardados,
        perfilDestino
      ];
    }

    await perfil.save();

    return res.status(200).json({
      mensaje: yaGuardado
        ? "Perfil quitado de guardados"
        : "Perfil guardado",
      guardado: !yaGuardado,
      total: perfil.guardados.length
    });

  } catch (error) {
    console.error(
      "Error al guardar perfil:",
      error.message
    );

    return res.status(500).json({
      mensaje: "Error interno al guardar el perfil"
    });
  }
}

// ========================================
// 6. LISTAR PERFILES GUARDADOS
// ========================================

export async function listarGuardados(req, res) {
  try {
    const { perfilId } = req.params;

    if (!mongoose.isValidObjectId(perfilId)) {
      return res.status(400).json({
        mensaje: "El perfilId no es válido"
      });
    }

    if (req.perfilId !== perfilId) {
      return res.status(403).json({
        mensaje: "No puedes ver los guardados de otra viajera"
      });
    }

    const perfil = await Perfil.findById(perfilId)
      .populate(
        "guardados",
        "nombre usuario fotoUrl atributos"
      );

    if (!perfil) {
      return res.status(404).json({
        mensaje: "Perfil no encontrado"
      });
    }

    // Guardar un perfil como favorito NO permite
    // acceder automáticamente a su teléfono.
    const guardadosSeguros = (perfil.guardados || []).map(
      (guardado) => perfilConCompatibilidad(guardado, perfil.atributos, false)
    );

    return res.status(200).json({
      mensaje: "Guardados obtenidos correctamente",
      guardados: guardadosSeguros
    });

  } catch (error) {
    console.error(
      "Error al listar guardados:",
      error.message
    );

    return res.status(500).json({
      mensaje: "Error interno al listar guardados"
    });
  }
}

// ========================================
// 7. VER SOLICITUDES ENVIADAS
// ========================================

export async function verSolicitudesEnviadas(req, res) {
  try {
    const { perfilId } = req.params;

    if (!mongoose.isValidObjectId(perfilId)) {
      return res.status(400).json({
        mensaje: "El perfilId no es válido"
      });
    }

    if (req.perfilId !== perfilId) {
      return res.status(403).json({
        mensaje: "No puedes ver las solicitudes de otra viajera"
      });
    }


    const miPerfil = await Perfil.findById(
      req.perfilId
    ).select("atributos");

    if (!miPerfil) {
      return res.status(404).json({
        mensaje: "Perfil autenticado no encontrado"
      });
    }

    const solicitudes = await Match.find({
      perfilOrigen: perfilId,
      estado: "pendiente"
    })
      .populate(
        "perfilDestino",
        "nombre usuario fotoUrl atributos"
      )
      .sort({ fecha: -1 });

    const solicitudesSeguras = solicitudes.map((solicitud) => {
      const datos = solicitud.toObject();

      // No mostrar teléfono mientras
      // la solicitud está pendiente.
      datos.perfilDestino = perfilConCompatibilidad(solicitud.perfilDestino, miPerfil.atributos, false);

      return datos;
    });

    return res.status(200).json({
      mensaje: "Solicitudes enviadas obtenidas correctamente",
      solicitudes: solicitudesSeguras
    });

  } catch (error) {
    console.error(
      "Error al obtener enviadas:",
      error.message
    );

    return res.status(500).json({
      mensaje: "Error interno al obtener las solicitudes enviadas"
    });
  }
}

// ========================================
// 8. RETIRAR UNA SOLICITUD ENVIADA
// ========================================

export async function retirarSolicitudEnviada(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "El ID de la solicitud no es válido"
      });
    }

    const solicitud = await Match.findById(id);

    if (!solicitud) {
      return res.status(404).json({
        mensaje: "La solicitud no existe"
      });
    }

    // Solo quien la envió puede retirarla.
    if (
      String(solicitud.perfilOrigen) !== String(req.perfilId)
    ) {
      return res.status(403).json({
        mensaje: "No puedes retirar una solicitud que no enviaste"
      });
    }

    if (solicitud.estado !== "pendiente") {
      return res.status(409).json({
        mensaje: "Solo podés retirar solicitudes pendientes"
      });
    }

    await Match.findByIdAndDelete(id);

    return res.status(200).json({
      mensaje: "Solicitud retirada correctamente"
    });

  } catch (error) {
    console.error(
      "Error al retirar solicitud:",
      error.message
    );

    return res.status(500).json({
      mensaje: "Error interno al retirar la solicitud"
    });
  }
}


// Cancelar un match confirmado.
// Solo uno de sus dos participantes puede hacerlo.
export async function cancelarMatchConfirmado(req, res) {
  try {
    const id = String(req.params.id || "");
    const perfilId = req.perfilId;

    if (!perfilId) {
      return res.status(401).json({
        mensaje: "Debes iniciar sesion."
      });
    }

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        mensaje: "Identificador de match invalido."
      });
    }

    const eliminado = await Match.findOneAndDelete({
      _id: id,
      estado: "confirmado",
      $or: [
        { perfilOrigen: perfilId },
        { perfilDestino: perfilId }
      ]
    });

    if (!eliminado) {
      return res.status(404).json({
        mensaje: "No existe un match confirmado que puedas cancelar."
      });
    }

    return res.status(200).json({
      mensaje: "Match cancelado correctamente.",
      matchId: id
    });
  } catch (error) {
    console.error("Error al cancelar match:", error.message);
    return res.status(500).json({
      mensaje: "No se pudo cancelar el match."
    });
  }
}
