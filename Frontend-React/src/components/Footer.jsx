const FOTOGRAFIAS = [
  {
    nombre: "Cataratas del Iguazú",
    autor: "Juan",
    licencia: "CC BY 2.0",
    url: "https://commons.wikimedia.org/wiki/File:Iguazu_Falls_in_Argentina.jpg"
  },
  {
    nombre: "Glaciar Perito Moreno",
    autor: "Sionvalais",
    licencia: "CC BY-SA 3.0",
    url: "https://commons.wikimedia.org/wiki/File:Perito_Moreno_Argentina.jpg"
  },
  {
    nombre: "Salinas Grandes",
    autor: "Diego Alejandro Troilo",
    licencia: "CC BY-SA 3.0",
    url: "https://commons.wikimedia.org/wiki/File:Salinas_Grandes,_Jujuy,_Argentina.JPG"
  },
  {
    nombre: "Bariloche",
    autor: "JuaniCape",
    licencia: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Bariloche,Argentina.JPG"
  },
  {
    nombre: "Obelisco",
    autor: "Iurii Volkov",
    licencia: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Obelisk_in_Buenos_Aires.jpg"
  }
];

export default function Footer() {
  return (
    <footer className="bg-white border-top border-2 mt-auto pt-3 pb-4 text-center footer-viajarg">
      <div className="container">
        <p className="small mb-0 fw-semibold">
          <strong>ViajARG</strong> • Mates, kilómetros
          y nuevas historias por toda Argentina
        </p>

        <p className="creditos-fotograficos small mb-0 mt-2">
          Fotografías:{" "}
          {FOTOGRAFIAS.map((foto, indice) => (
            <span key={foto.nombre}>
              {indice > 0 && " · "}
              <a
                href={foto.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {foto.nombre} — {foto.autor} ({foto.licencia})
              </a>
            </span>
          ))}
          . Se aplicó recorte y oscurecimiento para el fondo.
        </p>
      </div>
    </footer>
  );
}
