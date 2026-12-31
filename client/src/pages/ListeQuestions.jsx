import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { api } from "../api";
import Gabarit from "../components/Gabarit";
import "../detail.css";
import "../tableau.css";

const vues = [
  { id: "toutes", nom: "Toutes" },
  { id: "sans-reponse", nom: "Sans réponse" },
  { id: "miennes", nom: "Les miennes" },
];

function Contenu() {
  const [vue, setVue] = useState("toutes");
  const [liste, setListe] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;
    setListe(null);
    setErreur("");
    api(`/moi/questions?vue=${vue}`)
      .then((d) => actif && setListe(d))
      .catch((e) => actif && setErreur(e.message));
    return () => { actif = false; };
  }, [vue]);

  return (
    <div>
      <h1>Questions de ma filière</h1>
      <div className="onglets">
        {vues.map((v) => (
          <button key={v.id} className={vue === v.id ? "actif" : ""} onClick={() => setVue(v.id)}>
            {v.nom}
          </button>
        ))}
      </div>

      {erreur && <p className="erreur">{erreur}</p>}
      {!liste && !erreur && <p>Chargement...</p>}

      {liste && (
        <div className="panneau">
          {liste.length === 0 && (
            <p>Aucune question ici. Ouvre une épreuve pour en poser une.</p>
          )}
          {liste.map((q) => (
            <Link key={q.id} to={`/epreuves/${q.epreuveId}`} className="ligne">
              <MessageCircle size={22} />
              <div className="infos">
                <strong>{q.texte.slice(0, 120)}</strong>
                <div>{q.epreuve}</div>
                <small>
                  {q.auteur} · {new Date(q.date).toLocaleDateString("fr-FR")} · {q.reponses} réponse(s)
                </small>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ListeQuestions() {
  return <Gabarit>{() => <Contenu />}</Gabarit>;
}