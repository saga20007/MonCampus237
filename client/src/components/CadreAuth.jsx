import { Link } from "react-router-dom";
import { ArrowLeft, GraduationCap } from "lucide-react";
import "../auth.css";

export default function CadreAuth({ titre, sousTitre, children }) {
  return (
    <main className="page-auth">
      <Link to="/" className="retour">
        <ArrowLeft size={18} /> Retour à l'accueil
      </Link>
      <section className="carte-auth">
        <div className="logo">
          <GraduationCap size={48} />
          MonCampus237
        </div>
        <h1>{titre}</h1>
        <p className="sous-titre">{sousTitre}</p>
        {children}
      </section>
    </main>
  );
}