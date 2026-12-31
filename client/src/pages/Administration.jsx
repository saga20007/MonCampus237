import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { CircleCheck, Clock, Trash2 } from "lucide-react";
import { api, chargerFichier } from "../api";
import { precision } from "../types";
import Gabarit from "../components/Gabarit";
import Miniature from "../components/Miniature";
import FormEpreuve from "../components/FormEpreuve";

function Gestion({ user }) {
  const [liste, setListe] = useState([]);
  const [erreur, setErreur] = useState("");

  const signaler = (e) => setErreur(e.message);

  // Les épreuves en attente sont affichées en premier
  const charger = () =>
    Promise.all([api("/epreuves/attente"), api("/epreuves")])
      .then(([attente, validees]) => setListe([...attente, ...validees]))
      .catch(signaler);

  useEffect(() => { charger(); }, []);

  async function ouvrir(id, corrige) {
    setErreur("");
    const onglet = window.open("", "_blank");
    try {
      const url = URL.createObjectURL(await chargerFichier(id, corrige));
      if (onglet) onglet.location = url;
      else setErreur("Autorise les fenêtres pop-up pour ce site");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      onglet?.close();
      signaler(err);
    }
  }

  async function agir(chemin, methode, question) {
    if (question && !window.confirm(question)) return;
    setErreur("");
    try {
      await api(chemin, undefined, methode);
      await charger();
    } catch (err) {
      signaler(err);
    }
  }

  return (
    <div className="panneaux">
      <FormEpreuve user={user} titre="Ajouter une épreuve" onAjoute={charger} />

      <section className="panneau">
        <h2>Épreuves ({liste.length})</h2>
        {erreur && <p className="erreur">{erreur}</p>}
        {liste.length === 0 && <p>Aucune épreuve pour l'instant.</p>}
        {liste.map((x) => (
          <div className="ligne" key={x.id}>
            <Miniature id={x.id} onClick={() => ouvrir(x.id)} />
            <div className="infos">
              <strong>{x.matiere} - {x.niveau} - {x.annee}</strong>
              <div>{x.ecole?.nom}</div>
              <div>{precision(x)}</div>
              <div>{x.filiere?.nom} · {Math.ceil(x.taille / 1024)} Ko</div>
              <div className="statut">
                {x.statut === "en_attente"
                  ? <><Clock size={16} /> En attente</>
                  : <><CircleCheck size={16} /> Validée</>}
              </div>
              <div className="actions">
                <button type="button" onClick={() => ouvrir(x.id)}>Voir</button>
                {x.tailleCorrige && (
                  <button type="button" onClick={() => ouvrir(x.id, true)}>Corrigé</button>
                )}
                {x.statut === "en_attente" && (
                  <button type="button" onClick={() => agir(`/epreuves/${x.id}/valider`, "POST")}>
                    Valider
                  </button>
                )}
              </div>
            </div>
            <button className="danger" aria-label="Supprimer"
              onClick={() => agir(`/epreuves/${x.id}`, "DELETE", "Supprimer cette épreuve ?")}>
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

export default function Administration() {
  return (
    <Gabarit>
      {(user) => ["admin", "responsable"].includes(user.role)
        ? <Gestion user={user} />
        : <Navigate to="/tableau-de-bord" replace />}
    </Gabarit>
  );
}