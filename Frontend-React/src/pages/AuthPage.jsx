import { useState } from "react";
import Logo from "../components/Logo.jsx";
import Login from "./Login.jsx";
import Registro from "./Registro.jsx";

export default function AuthPage({ onAutenticado }) {
  const [vista, setVista] = useState("login");

  return (
    <section className="container my-auto py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="marco-filete rounded-4 p-4 p-md-5 position-relative overflow-hidden">
            <div className="text-center mb-4">
              <Logo />
              <p className="small text-muted mb-0">
                Encontrá tu match ideal para recorrer Argentina
              </p>
            </div>

            {vista === "login" ? (
              <Login
                onAutenticado={onAutenticado}
                onIrRegistro={() => setVista("registro")}
              />
            ) : (
              <Registro
                onAutenticado={onAutenticado}
                onIrLogin={() => setVista("login")}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
