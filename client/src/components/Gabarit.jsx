import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen, FileText, GraduationCap, House, KanbanSquare, LogOut, Moon, Sun,
  Menu, MessageCircle, MessagesSquare, Upload,NotebookPen, Settings, Globe, User,
} from "lucide-react";
import { api } from "../api";
import "../gabarit.css";
import "../theme.css";

// Sans "lien", le module est affiché comme "Bientôt"
const modules = [
  { nom: "Accueil", icone: Globe, lien: "/" },
  { nom: "Tableau de bord", icone: House, lien: "/tableau-de-bord" },
  { nom: "Épreuves", icone: FileText, lien: "/epreuves" },
  { nom: "Proposer", icone: Upload, lien: "/proposer" },
  { nom: "Questions", icone: MessageCircle, lien: "/questions" },
  { nom: "Notes", icone: NotebookPen },
  { nom: "Livres", icone: BookOpen },
  { nom: "Chat", icone: MessagesSquare },
  { nom: "TaskBoard", icone: KanbanSquare },
  { nom: "Profil", icone: User, lien: "/profil" },
];

const barre = [
  { nom: "Accueil", icone: House, lien: "/tableau-de-bord" },
  { nom: "Épreuves", icone: FileText, lien: "/epreuves" },
  { nom: "Questions", icone: MessageCircle, lien: "/questions" },
  { nom: "Profil", icone: User, lien: "/profil" },
];

function Entree({ nom, icone: Icone, lien, fermer }) {
  const contenu = (
    <>
      <Icone size={22} /> <span className="texte">{nom}</span>
    </>
  );
  if (!lien) {
    return (
      <span className="lien inactif" title={`${nom} : bientôt`}>
        {contenu} <small>Bientôt</small>
      </span>
    );
  }
  return (
    <NavLink to={lien} className="lien" title={nom} onClick={fermer}>
      {contenu}
    </NavLink>
  );
}

export default function Gabarit({ children }) {
  const [user, setUser] = useState(null);
  const [erreur, setErreur] = useState("");
  const [ouvert, setOuvert] = useState(false);
  const [sombre, setSombre] = useState(localStorage.getItem("theme") === "sombre");

  function changerTheme() {
    localStorage.setItem("theme", sombre ? "clair" : "sombre");
    setSombre(!sombre);
  }
  const navigate = useNavigate();
  const fermer = () => setOuvert(false);

  function deconnecter() {
    localStorage.removeItem("token");
    navigate("/connexion");
  }

  useEffect(() => {
    api("/auth/me")
      .then((d) => setUser(d.user))
      .catch((e) => {
        if (e.statut === 401) {
          localStorage.removeItem("token");
          navigate("/connexion");
        } else setErreur(e.message);
      });
  }, [navigate]);

  if (!user) return <p className="attente">{erreur || "Chargement..."}</p>;

  const gestion = ["admin", "responsable"].includes(user.role);

  return (
     <div className={sombre ? "app sombre" : "app"}>
      <header className="haut-mobile">
        <strong>MonCampus237</strong>
        <button onClick={() => setOuvert(!ouvert)} aria-label="Menu"><Menu /></button>
      </header>

      <aside className={ouvert ? "cote ouvert" : "cote"}>
        <div className="lien">
          <GraduationCap size={28} /> <strong className="texte">MonCampus237</strong>
        </div>
          {modules
          .filter((m) => !(gestion && m.lien === "/proposer"))
          .map((m) => <Entree key={m.nom} {...m} fermer={fermer} />)}
        {gestion && (
          <Entree nom="Administration" icone={Settings} lien="/administration" fermer={fermer} />
        )}
                <button className="lien" onClick={changerTheme} title="Changer de thème">
          {sombre ? <Sun size={22} /> : <Moon size={22} />}
          <span className="texte">{sombre ? "Mode clair" : "Mode sombre"}</span>
        </button>
        <button className="lien" onClick={deconnecter} title="Se déconnecter">
          <LogOut size={22} /> <span className="texte">Déconnexion</span>
        </button>
      </aside>

      <main className="contenu">{children(user)}</main>

      <nav className="bas">
        {barre.map((m) => <Entree key={m.nom} {...m} fermer={fermer} />)}
      </nav>
    </div>
  );
}