import { useEffect, useState } from "react";

import SolicitudCard from "../components/SolicitudCard.jsx";

import {
  obtenerRecibidas,
  obtenerEnviadas,
  responderSolicitud,
  retirarSolicitud
} from "../services/solicitudesService.js";

export default function Solicitudes({
  perfil,
  onDatosActualizados
}) {
  const perfilId = perfil?.id || perfil?._id;

  const [recibidas, setRecibidas] = useState([]);
  const [enviadas, setEnviadas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [ocupadoId, setOcupadoId] = useState(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError("");

      try {
        const [listaRecibidas, listaEnviadas] = await Promise.all([
          obtenerRecibidas(perfilId),
          obtenerEnviadas(perfilId)
        ]);

        if (!activo) return;

        setRecibidas(listaRecibidas);
        setEnviadas(listaEnviadas);
      } catch (err) {
        if (activo) setError(err.message);
      } finally {
        if (activo) setCargando(false);
      }
    }

    if (perfilId) {
      cargar();
    }

    return () => {
      activo = false;
    };
  }, [perfilId]);

  async function realizarAccion(solicitudId, accion) {
    setOcupadoId(solicitudId);
    setError("");
    setAviso("");

    try {
      if (accion === "retirar") {
        await retirarSolicitud(solicitudId);
      } else {
        await responderSolicitud(solicitudId, accion);
      }

      const [nuevasRecibidas, nuevasEnviadas] =
        await Promise.all([
          obtenerRecibidas(perfilId),
          obtenerEnviadas(perfilId)
        ]);

      setRecibidas(nuevasRecibidas);
      setEnviadas(nuevasEnviadas);

      onDatosActualizados?.();

      const mensajes = {
        confirmado: "Solicitud aceptada correctamente.",
        rechazado: "Solicitud rechazada correctamente.",
        retirar: "Solicitud retirada correctamente."
      };

      setAviso(mensajes[accion]);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setOcupadoId(null);
    }
  }

  return (
    <>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {aviso && (
        <div className="alert alert-success" role="status">
          {aviso}
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-7">
          <section className="marco-filete rounded-4 p-4 h-100">
            <h2 className="h4 titulo-fileteado mb-1">
              Quieren Hacer Match con Vos
            </h2>

            <p className="small text-muted mb-4">
              Aceptá para hacer match y desbloquear
              el teléfono de contacto.
            </p>

            {cargando ? (
              <p className="text-muted">
                Cargando solicitudes recibidas...
              </p>
            ) : recibidas.length === 0 ? (
              <div className="alert alert-light border mb-0">
                No tenés solicitudes recibidas pendientes.
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {recibidas.map((solicitud) => (
                  <SolicitudCard
                    key={solicitud.id}
                    solicitud={solicitud}
                    tipo="recibida"
                    ocupado={ocupadoId !== null}
                    onAccion={realizarAccion}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="col-lg-5">
          <section className="marco-filete rounded-4 p-4 h-100">
            <h2 className="h4 titulo-fileteado mb-1">
              Tus Likes Enviados
            </h2>

            <p className="small text-muted mb-4">
              Personas a las que ya les pediste match
              y están pendientes de respuesta.
            </p>

            {cargando ? (
              <p className="text-muted">
                Cargando solicitudes enviadas...
              </p>
            ) : enviadas.length === 0 ? (
              <div className="alert alert-light border mb-0">
                No tenés solicitudes enviadas pendientes.
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {enviadas.map((solicitud) => (
                  <SolicitudCard
                    key={solicitud.id}
                    solicitud={solicitud}
                    tipo="enviada"
                    ocupado={ocupadoId !== null}
                    onAccion={realizarAccion}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
