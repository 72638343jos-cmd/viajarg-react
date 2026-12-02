import { useEffect, useState } from "react";

import CampoFormulario from "../components/CampoFormulario.jsx";
import ListaChecks from "../components/ListaChecks.jsx";

import {
  PROVINCIAS_ARGENTINA,
  MODALIDADES_VIAJE,
  PRESUPUESTOS_NIVEL,
  HOBBYS_COMUNES
} from "../data/catalogos.js";

import {
  obtenerMiPerfil,
  prepararFormulario,
  actualizarMiPerfil
} from "../services/miPerfilService.js";

const AVATAR = "/assets/img/avatar-viajarg.svg";

function fechaLocal() {
  const hoy = new Date();

  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
}

export default function MiPerfil({
  perfil,
  onPerfilActualizado
}) {
  const perfilId = perfil?.id || perfil?._id;

  const [original, setOriginal] = useState(null);
  const [datos, setDatos] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const [vistaPrevia, setVistaPrevia] = useState(false);
  const [fotoRota, setFotoRota] = useState(false);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError("");

      try {
        const respuesta = await obtenerMiPerfil(perfilId);

        if (!activo) return;

        setOriginal(respuesta);
        setDatos(prepararFormulario(respuesta));
      } catch (err) {
        if (activo) setError(err.message);
      } finally {
        if (activo) setCargando(false);
      }
    }

    if (perfilId) cargar();

    return () => {
      activo = false;
    };
  }, [perfilId]);

  function actualizar(campo, valor) {
    setDatos((anterior) => ({
      ...anterior,
      [campo]: valor
    }));

    setAviso("");
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError("");
    setAviso("");

    if (
      !datos.fechaDesde ||
      !datos.fechaHasta ||
      datos.fechaDesde > datos.fechaHasta
    ) {
      setError("Las fechas del viaje no son válidas.");
      return;
    }

    if (datos.fechaDesde < fechaLocal()) {
      setError(
        "La fecha de inicio no puede ser anterior a hoy."
      );
      return;
    }

    if (datos.hobbys.length === 0) {
      setError("Seleccioná al menos un hobby.");
      return;
    }

    if (datos.destinos.length === 0) {
      setError("Seleccioná al menos un destino.");
      return;
    }

    if (!datos.presupuesto || !datos.modalidad) {
      setError("Completá las preferencias del viaje.");
      return;
    }

    setGuardando(true);

    try {
      const actualizado = await actualizarMiPerfil(
        original,
        datos,
        perfil
      );

      setOriginal(actualizado);
      setDatos(prepararFormulario(actualizado));

      onPerfilActualizado(actualizado);

      setAviso(
        "Perfil e Información del Viaje actualizados correctamente."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return (
      <div className="marco-filete rounded-4 p-4">
        Cargando tu perfil desde MongoDB Atlas...
      </div>
    );
  }

  if (!datos || !original) {
    return (
      <div className="alert alert-danger" role="alert">
        {error || "No se pudo cargar tu perfil."}
      </div>
    );
  }

  const at = original.atributos || {};

  const residencia = [
    datos.ciudad,
    datos.provincia
  ].filter(Boolean).join(", ") || "Residencia no indicada";

  const presupuestoOriginal = at.presupuesto;

  const presupuestos = [
    ...PRESUPUESTOS_NIVEL
  ];

  const modalidades = [
    ...new Set([
      ...MODALIDADES_VIAJE,
      ...(datos.modalidad ? [datos.modalidad] : [])
    ])
  ];

  const provincias = [
    ...new Set([
      ...PROVINCIAS_ARGENTINA,
      ...(datos.provincia ? [datos.provincia] : [])
    ])
  ];

  const destinosDisponibles = [
    ...new Set([
      ...PROVINCIAS_ARGENTINA,
      ...datos.destinos
    ])
  ];

  const hobbiesDisponibles = [
    ...new Set([
      ...HOBBYS_COMUNES,
      ...datos.hobbys
    ])
  ];

  return (
    <section>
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

      <form onSubmit={guardar}>
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="marco-filete rounded-4 p-4 h-100">

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 border-bottom pb-3">
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={
                      fotoRota || !datos.fotoUrl
                        ? AVATAR
                        : datos.fotoUrl
                    }
                    onError={() => setFotoRota(true)}
                    alt="Foto de perfil"
                    className="rounded-circle object-fit-cover border border-2 avatar-dorado"
                    width="72"
                    height="72"
                  />

                  <div>
                    <h2 className="h4 titulo-fileteado mb-0">
                      {original.nombre}
                    </h2>
                    <small className="text-muted d-block">
                      {residencia}
                    </small>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm fw-bold"
                  onClick={() => setVistaPrevia(true)}
                >
                  Vista previa pública
                </button>
              </div>

              <div className="mb-2">
                <CampoFormulario
                  id="perfil-foto"
                  etiqueta="Foto de perfil (URL)"
                  tipo="url"
                  valor={datos.fotoUrl}
                  cambiar={(valor) => {
                    setFotoRota(false);
                    actualizar("fotoUrl", valor);
                  }}
                  obligatorio
                />
              </div>

              <div className="mb-2">
                <CampoFormulario
                  id="perfil-telefono"
                  etiqueta="Número de teléfono / WhatsApp *"
                  tipo="tel"
                  valor={datos.telefono}
                  cambiar={(valor) => actualizar("telefono", valor)}
                  obligatorio
                />

                <div className="form-text text-primary fw-semibold">
                  🔒 Tus matchs tendrán acceso a esta información
                  para coordinar un viaje.
                </div>
              </div>

              <div className="row g-2 mb-2">
                <div className="col-md-6">
                  <CampoFormulario
                    id="perfil-ciudad"
                    etiqueta="Ciudad de residencia *"
                    valor={datos.ciudad}
                    cambiar={(valor) => actualizar("ciudad", valor)}
                    obligatorio
                  />
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="perfil-provincia"
                    className="form-label fw-bold small"
                  >
                    Provincia de residencia *
                  </label>

                  <select
                    id="perfil-provincia"
                    className="form-select form-select-sm border-2"
                    value={datos.provincia}
                    onChange={(e) =>
                      actualizar("provincia", e.target.value)
                    }
                    required
                  >
                    <option value="">Seleccioná una provincia</option>
                    {provincias.map((p) => (
                      <option value={p} key={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="row g-2 mb-2">
                <div className="col-md-6">
                  <CampoFormulario
                    id="perfil-empleo"
                    etiqueta="Empleo"
                    valor={datos.empleo}
                    cambiar={(valor) => actualizar("empleo", valor)}
                  />
                </div>

                <div className="col-md-6">
                  <CampoFormulario
                    id="perfil-idiomas"
                    etiqueta="Idiomas"
                    valor={datos.idiomas}
                    cambiar={(valor) => actualizar("idiomas", valor)}
                  />
                </div>
              </div>

              <div className="mb-3">
                <div className="form-label fw-bold small">
                  Hobbys (podés seleccionar más de uno):
                </div>

                <ListaChecks
                  opciones={hobbiesDisponibles}
                  seleccionados={datos.hobbys}
                  cambiar={(valores) => actualizar("hobbys", valores)}
                  columnas="row-cols-2"
                />
              </div>

              <div className="mb-3">
                <label
                  htmlFor="perfil-galeria"
                  className="form-label fw-bold small"
                >
                  Galería de fotos (URLs separadas por coma)
                </label>

                <textarea
                  id="perfil-galeria"
                  className="form-control form-control-sm border-2"
                  rows={2}
                  value={datos.galeriaFotos}
                  onChange={(e) =>
                    actualizar("galeriaFotos", e.target.value)
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="perfil-viajes"
                  className="form-label fw-bold small"
                >
                  Viajes que ya realizaste:
                </label>

                <textarea
                  id="perfil-viajes"
                  className="form-control form-control-sm border-2"
                  rows={2}
                  value={datos.viajesRealizados}
                  onChange={(e) =>
                    actualizar("viajesRealizados", e.target.value)
                  }
                />
              </div>

            </div>
          </div>

          <div className="col-lg-6">
            <div className="marco-filete rounded-4 p-4 h-100 d-flex flex-column">
              <h2 className="h4 titulo-fileteado mb-1">
                Información del Viaje
              </h2>

              <p className="small text-muted mb-3">
                Definí tu disponibilidad y preferencias
                para calcular tu afinidad con otros viajeros.
              </p>

              <div className="row g-2 mb-3">
                <div className="col-md-6">
                  <CampoFormulario
                    id="perfil-desde"
                    etiqueta="Fechas disponibles — Desde *"
                    tipo="date"
                    valor={datos.fechaDesde}
                    cambiar={(valor) => actualizar("fechaDesde", valor)}
                    obligatorio
                  />
                </div>

                <div className="col-md-6">
                  <CampoFormulario
                    id="perfil-hasta"
                    etiqueta="Fechas disponibles — Hasta *"
                    tipo="date"
                    valor={datos.fechaHasta}
                    cambiar={(valor) => actualizar("fechaHasta", valor)}
                    obligatorio
                  />
                </div>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-md-6">
                  <label
                    htmlFor="perfil-presupuesto"
                    className="form-label fw-bold small"
                  >
                    Presupuesto *
                  </label>

                  <select
                    id="perfil-presupuesto"
                    className="form-select form-select-sm border-2"
                    value={datos.presupuesto}
                    onChange={(e) =>
                      actualizar("presupuesto", e.target.value)
                    }
                    required
                  >
                    <option value="">Seleccioná presupuesto</option>

                    {datos.presupuesto === "__importe_original__" && (
                      <option value="__importe_original__">
                        Importe anterior: ${Number(
                          presupuestoOriginal
                        ).toLocaleString("es-AR")}
                      </option>
                    )}

                    {presupuestos.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="perfil-modalidad"
                    className="form-label fw-bold small"
                  >
                    Modalidad de viaje *
                  </label>

                  <select
                    id="perfil-modalidad"
                    className="form-select form-select-sm border-2"
                    value={datos.modalidad}
                    onChange={(e) =>
                      actualizar("modalidad", e.target.value)
                    }
                    required
                  >
                    <option value="">Seleccioná modalidad</option>

                    {modalidades.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <div className="form-label fw-bold small">
                  Destino (provincia/s — podés escoger más de una) *
                </div>

                <ListaChecks
                  opciones={destinosDisponibles}
                  seleccionados={datos.destinos}
                  cambiar={(valores) => actualizar("destinos", valores)}
                  columnas="row-cols-2 row-cols-sm-3"
                />
              </div>

              <button
                type="submit"
                className="btn btn-celeste-oro w-100 py-2 mt-auto"
                disabled={guardando}
              >
                {guardando
                  ? "Guardando cambios..."
                  : "Guardar Perfil e Información del Viaje"}
              </button>
            </div>
          </div>
        </div>
      </form>

      {vistaPrevia && (
        <>
          <div
            className="modal d-block"
            role="dialog"
            aria-modal="true"
            aria-label="Vista previa pública"
            tabIndex={-1}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h2 className="modal-title h5 titulo-fileteado">
                    Vista previa pública
                  </h2>

                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Cerrar"
                    onClick={() => setVistaPrevia(false)}
                  />
                </div>

                <div className="modal-body">
                  <h3 className="h5">{original.nombre}</h3>

                  <p><strong>Residencia:</strong> {residencia}</p>

                  <p>
                    <strong>Hobbys:</strong>{" "}
                    {datos.hobbys.join(", ") || "No indicados"}
                  </p>

                  <p>
                    <strong>Destinos:</strong>{" "}
                    {datos.destinos.join(", ") || "No indicados"}
                  </p>

                  <p>
                    <strong>Modalidad:</strong> {datos.modalidad}
                  </p>

                  <p className="small text-muted mb-0">
                    El número de teléfono no aparece en
                    la vista pública del perfil.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-backdrop fade show" />
        </>
      )}
    </section>
  );
}
