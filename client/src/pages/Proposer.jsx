import { useEffect, useState } from "react";
import { api } from "../api";
import { precision } from "../types";
import Gabarit from "../components/Gabarit";
import Miniature from "../components/Miniature";
import FormEpreuve from "../components/FormEpreuve";

function Contenu({ user }) {
  const [liste, setListe] = useState([]);
  const [erreur, setErreur] = useState("");

  const charger = () =>
    api("/epreuves/mes-propositions").then(setListe).catch((e) => setErreur(e.message));

  useEffect(() => { charger(); }, []);

  return (
    <div className="panneaux">
      <FormEpreuve user={user} titre="Proposer une épreuve" onAjoute={charger} />

      <section className="panneau">
        <h2>Mes envois ({liste.length})</h2>
        {erreur && <p className="erreur">{erreur}</p>}
        {liste.length === 0 && <p>Tu n'as encore rien envoyé.</p>}
        {liste.map((x) => (
          <div className="ligne" key={x.id}>
            <Miniature id={x.id} />
            <div className="infos">
              <strong>{x.matiere} - {x.niveau} - {x.annee}</strong>
              <div>{precision(x)}</div>
              <div className="statut">
                {x.statut === "en_attente" ? "En attente" : "Validée"}
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export default function Proposer() {
  return <Gabarit>{(user) => <Contenu user={user} />}</Gabarit>;
}