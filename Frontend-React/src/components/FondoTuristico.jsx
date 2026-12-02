import { useEffect, useRef, useState } from "react";

// Los mismos cinco enlaces del frontend original.
// Fotografías externas: no se guardan localmente.
const DESTINOS = [
  "https://commons.wikimedia.org/wiki/Special:FilePath/Iguazu_Falls_in_Argentina.jpg?width=1920",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Perito_Moreno_Argentina.jpg?width=1920",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Salinas_Grandes,_Jujuy,_Argentina.JPG?width=1920",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Bariloche,Argentina.JPG?width=1920",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Obelisk_in_Buenos_Aires.jpg?width=1920"
];

export default function FondoTuristico() {
  // Exactamente dos capas, como en el HTML original.
  const [imagenes, setImagenes] = useState([
    DESTINOS[0],
    ""
  ]);

  const [capaVisible, setCapaVisible] = useState(0);

  // Referencias que no provocan renderizados.
  const indiceRef = useRef(0);
  const capaRef = useRef(0);
  const pendienteRef = useRef(null);

  useEffect(() => {
    const reducirMovimiento = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducirMovimiento) return;

    // Igual que el original: cada 9000 ms.
    const intervalo = window.setInterval(() => {
      // Evitar iniciar otra carga si una sigue pendiente.
      if (pendienteRef.current) return;

      const siguienteIndice =
        (indiceRef.current + 1) % DESTINOS.length;

      const nuevaCapa = 1 - capaRef.current;
      const siguienteUrl = DESTINOS[siguienteIndice];

      pendienteRef.current = {
        indice: siguienteIndice,
        capa: nuevaCapa,
        url: siguienteUrl
      };

      // React cambia la fuente de la capa oculta.
      setImagenes((anteriores) => {
        const nuevas = [...anteriores];
        nuevas[nuevaCapa] = siguienteUrl;
        return nuevas;
      });
    }, 9000);

    // Evita intervalos duplicados en React StrictMode.
    return () => {
      window.clearInterval(intervalo);
    };
  }, []);

  function imagenCargada(numeroCapa, url) {
    const pendiente = pendienteRef.current;

    // La primera fotografía ya está activa desde el inicio.
    if (!pendiente) return;

    if (
      pendiente.capa !== numeroCapa ||
      pendiente.url !== url
    ) {
      return;
    }

    // La imagen terminó de cargar: cambiar de capa.
    indiceRef.current = pendiente.indice;
    capaRef.current = numeroCapa;
    pendienteRef.current = null;

    // El CSS original produce la transición suave.
    setCapaVisible(numeroCapa);
  }

  function imagenFallida(numeroCapa, url) {
    const pendiente = pendienteRef.current;

    console.warn(
      "ViajARG: no se pudo cargar una fotografía:",
      url
    );

    if (
      pendiente &&
      pendiente.capa === numeroCapa &&
      pendiente.url === url
    ) {
      // Igual que el original, saltar la fotografía fallida.
      indiceRef.current = pendiente.indice;
      pendienteRef.current = null;
    }
  }

  return (
    <div
      className="fondo-turistico"
      aria-hidden="true"
    >
      {imagenes.map((url, numeroCapa) => (
        <img
          key={numeroCapa}
          src={url || undefined}
          alt=""
          className={
            "fondo-turistico-imagen " +
            (capaVisible === numeroCapa ? "activa" : "")
          }
          onLoad={() => imagenCargada(numeroCapa, url)}
          onError={() => imagenFallida(numeroCapa, url)}
        />
      ))}
    </div>
  );
}
