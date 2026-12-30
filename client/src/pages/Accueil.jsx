import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, Atom, BookOpen, Calculator, ChartColumn, Code,
   FlaskConical, Flame, GraduationCap, Search,
} from "lucide-react";
import { api } from "../api";
import "../accueil.css";
import Miniature from "../components/Miniature";

const matieres = [
  { nom: "Mathématiques", icone: Calculator },
  { nom: "Physique", icone: Atom },
  { nom: "Informatique", icone: Code },
  { nom: "Analyse", icone: ChartColumn },
  { nom: "Chimie", icone: FlaskConical },
  { nom: "Français", icone: BookOpen },
];

function ilYa(date) {
  const jours = Math.floor((Date.now() - new Date(date)) / 86400000);
  return jours < 1 ? "Aujourd'hui" : `Il y a ${jours} j`;
}

export default function Accueil() {
  const [texte, setTexte] = useState("");
  const [dernieres, setDernieres] = useState([]);
    const [user, setUser] = useState(null);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      api("/auth/me").then((d) => setUser(d.user)).catch(() => setUser(null));
    }
  }, []);
  const navigate = useNavigate();

  useEffect(() => {
    api("/public/dernieres").then(setDernieres).catch(() => setDernieres([]));
  }, []);

  // La recherche est gardée, même s'il faut d'abord se connecter
  function chercher(mot) {
    sessionStorage.setItem("recherche", mot);
    navigate("/epreuves");
  }

  function soumettre(e) {
    e.preventDefault();
    chercher(texte.trim());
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
            <Link to="/epreuves">Épreuves</Link>
            <Link to="/epreuves">Entraide</Link>
            <span>Livres <small>Bientôt</small></span>
          </nav>
            <div className="acc-actions">
            {user ? (
              <Link to="/tableau-de-bord" className="acc-bouton">Bonjour {user.nom}</Link>
            ) : (
              <>
                <Link to="/connexion" className="acc-bouton clair">Connexion</Link>
                <Link to="/inscription" className="acc-bouton">Inscription</Link>
              </>
            )}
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
          <form className="acc-recherche" onSubmit={soumettre}>
            <Search size={20} />
            <input aria-label="Rechercher une matière" placeholder="Rechercher une matière..."
              value={texte} onChange={(e) => setTexte(e.target.value)} />
            <button>Rechercher</button>
          </form>
        </div>
      </section>

      <main className="acc-cadre">
        <h3><Flame size={20} /> Matières populaires</h3>
        <div className="acc-matieres">
          {matieres.map(({ nom, icone: Icone }) => (
            <button key={nom} className="acc-matiere" onClick={() => chercher(nom)}>
              <Icone size={26} /> {nom}
            </button>
          ))}
        </div>

        <div className="acc-titre">
          <h3><Flame size={20} /> Dernières épreuves</h3>
          <Link to="/epreuves">Voir tout <ArrowRight size={16} /></Link>
        </div>
        {dernieres.length === 0 && <p>Les premières épreuves arrivent bientôt.</p>}
        <ul className="acc-liste">
          {dernieres.map((x) => (
            <li key={x._id}>
              <Miniature id={x._id} onClick={() => navigate(`/epreuves/${x._id}`)} />
              <Link to={`/epreuves/${x._id}`}>{x.matiere} - {x.niveau} - {x.annee}</Link>
              <small>{ilYa(x.createdAt)}</small>
            </li>
          ))}
        </ul>
      </main>

      <footer className="acc-pied">MonCampus237 · by SAGA</footer>
    </div>
  );
}