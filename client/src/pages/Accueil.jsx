import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, Atom, BookOpen, Calculator, ChartColumn, Code,
  FileText, FlaskConical, Flame, GraduationCap, Search,
} from "lucide-react";
import "../accueil.css";

const matieres = [
  { nom: "Mathématiques", icone: Calculator },
  { nom: "Physique", icone: Atom },
  { nom: "Informatique", icone: Code },
  { nom: "Analyse", icone: ChartColumn },
  { nom: "Chimie", icone: FlaskConical },
  { nom: "Français", icone: BookOpen },
];

const exemples = [
  "Mathématiques - Niveau I - 2026",
  "Physique - Niveau II - 2026",
  "Informatique - Niveau I - 2026",
  "Analyse - Niveau II - 2026",
];

export default function Accueil() {
  const navigate = useNavigate();

  // Provisoire : la recherche demande de se connecter
  function rechercher(e) {
    e.preventDefault();
    navigate("/connexion");
  }

  return (
    <div className="acc">
      <header className="acc-barre">
        <div className="acc-cadre acc-nav">
          <Link to="/" className="acc-marque">
            <GraduationCap size={30} /> MonCampus237
          </Link>
          <nav className="acc-liens">
            <Link to="/">Accueil</Link>
            <a href="#epreuves">Épreuves</a>
            <span>Entraide <small>Bientôt</small></span>
            <span>Livres <small>Bientôt</small></span>
          </nav>
          <div className="acc-actions">
            <Link to="/connexion" className="acc-bouton clair">Connexion</Link>
            <Link to="/inscription" className="acc-bouton">Inscription</Link>
          </div>
        </div>
      </header>

      <section className="acc-hero">
        <div className="acc-cadre acc-hero-grille">
          <div>
            <h1>Mon<span>Campus237</span></h1>
            <h2>Tes épreuves, ton entraide, ta réussite !</h2>
            <p>Accède aux anciennes épreuves et pose tes questions en toute simplicité.</p>
          </div>
            <picture className="acc-illustration">
            <source media="(min-width: 900px)" srcSet="/etudiant.png" />
            <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="" />
            </picture>
          <form className="acc-recherche" onSubmit={rechercher}>
            <Search size={20} />
            <input aria-label="Rechercher" placeholder="Matière, filière, année..." />
            <button>Rechercher</button>
          </form>
        </div>
      </section>

      <main className="acc-cadre">
        <h3><Flame size={20} /> Matières populaires</h3>
        <div className="acc-matieres">
          {matieres.map(({ nom, icone: Icone }) => (
            <Link key={nom} to="/connexion" className="acc-matiere">
              <Icone size={26} /> {nom}
            </Link>
          ))}
        </div>

        <div className="acc-titre" id="epreuves">
          <h3><Flame size={20} /> Dernières épreuves (exemples)</h3>
          <Link to="/connexion">Voir tout <ArrowRight size={16} /></Link>
        </div>
        <ul className="acc-liste">
            {exemples.map((titre, i) => (
                <li key={titre}>
                <FileText size={20} /> {titre}
                <small>Il y a {i + 1} j</small>
                </li>
            ))}
        </ul>
      </main>

      <footer className="acc-pied">MonCampus237 · by SAGA</footer>
    </div>
  );
}