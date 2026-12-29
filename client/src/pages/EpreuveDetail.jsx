import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";
import { api, telechargerFichier } from "../api";
import Gabarit from "../components/Gabarit";
import Apercu from "../components/Apercu";
import Questions from "../components/Questions";
import "../detail.css";
import { precision } from "../types";

function Detail({ user }) {
  const { id } = useParams();
  const [epreuve, setEpreuve] = useState(null);
  const [corrige, setCorrige] = useState(false);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api(`/epreuves/${id}`).then(setEpreuve).catch((e) => setErreur(e.message));
  }, [id]);

  const telecharger = (c) =>
    telechargerFichier(epreuve, c).catch((e) => setErreur(e.message));

  if (!epreuve) return <p>{erreur || "Chargement..."}</p>;

  return (
    <div>
      <Link to="/epreuves" className="retour-liste"><ArrowLeft size={18} /> Retour</Link>
      <h1>{epreuve.matiere} - {epreuve.niveau} - {epreuve.annee}</h1>
      <p>{epreuve.ecole?.nom} · {epreuve.filiere?.nom}</p>
      <p>{precision(epreuve)}</p>
      {erreur && <p className="erreur">{erreur}</p>}

      <div className="detail">
        <section className="panneau">
          <div className="actions-detail">
            <button onClick={() => telecharger(false)}>
              <Download size={18} /> Épreuve ({Math.ceil(epreuve.taille / 1024)} Ko)
            </button>
            {epreuve.tailleCorrige && (
              <button onClick={() => telecharger(true)}>
                <Download size={18} /> Corrigé ({Math.ceil(epreuve.tailleCorrige / 1024)} Ko)
              </button>
            )}
          </div>
          {epreuve.tailleCorrige && (
            <div className="onglets">
              <button className={corrige ? "" : "actif"} onClick={() => setCorrige(false)}>
                Épreuve
              </button>
              <button className={corrige ? "actif" : ""} onClick={() => setCorrige(true)}>
                Corrigé
              </button>
            </div>
          )}
          <a href="#questions" className="vers-questions">Aller aux questions</a>
          <Apercu id={id} corrige={corrige} />
        </section>

        <div id="questions">
          <Questions epreuveId={id} user={user} />
        </div>
      </div>
    </div>
  );
}

export default function EpreuveDetail() {
  return <Gabarit>{(user) => <Detail user={user} />}</Gabarit>;
}