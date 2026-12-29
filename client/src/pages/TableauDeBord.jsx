import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import Miniature from "../components/Miniature";
import { api } from "../api";
import Gabarit from "../components/Gabarit";
import "../tableau.css";
import { precision } from "../types";

function Tuiles({ liste, vide }) {
  const navigate = useNavigate();
  if (liste.length === 0) return <p>{vide}</p>;

  return (
    <div className="tuiles">
      {liste.map((e) => (
        <article key={e.id} className="panneau tuile">
          <Miniature id={e.id} taille={400} onClick={() => navigate(`/epreuves/${e.id}`)} />
          <strong>{e.matiere}</strong>
          <span>{e.niveau} · {e.annee}</span>
          <small>{precision(e)}</small>
          <small>{e.filiere?.nom}</small>
          <small>{e.ecole?.nom}</small>
          <small>
            {Math.ceil(e.taille / 1024)} Ko · {e.tailleCorrige ? "Avec corrigé" : "Sans corrigé"}
          </small>
          <Link to={`/epreuves/${e.id}`}>Détail et questions</Link>
        </article>
      ))}
    </div>
  );
}

function Contenu({ user }) {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api("/moi/tableau-de-bord").then(setDonnees).catch((e) => setErreur(e.message));
  }, []);

  return (
    <div>
      <h1>Bonjour {user.nom}</h1>
      {erreur && <p className="erreur">{erreur}</p>}
      {!donnees && !erreur && <p>Chargement...</p>}
      {donnees && (
        <>
          <h2>Mes favoris</h2>
          <Tuiles liste={donnees.favoris} vide="Touche l'étoile d'une épreuve pour la garder ici." />

          <h2>Consultées récemment</h2>
          <Tuiles liste={donnees.recentes} vide="Aucune épreuve consultée pour l'instant." />

          <h2>Nouvelles questions dans ta filière</h2>
          <div className="panneau">
            {donnees.questions.length === 0 && <p>Aucune question pour l'instant.</p>}
            {donnees.questions.map((q) => (
              <Link key={q.id} to={`/epreuves/${q.epreuveId}`} className="ligne">
                <MessageCircle size={22} />
                <div className="infos">
                  <strong>{q.auteur} : {q.texte.slice(0, 90)}</strong>
                  <div>{q.epreuve} · {q.reponses} réponse(s)</div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function TableauDeBord() {
  return <Gabarit>{(user) => <Contenu user={user} />}</Gabarit>;
}