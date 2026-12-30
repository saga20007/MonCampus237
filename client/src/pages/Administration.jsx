import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { CircleCheck, Trash2 } from "lucide-react";
import { api, chargerFichier } from "../api";
import Miniature from "../components/Miniature";
import Gabarit from "../components/Gabarit";
import { TYPES, precision } from "../types";
import { creerApercu } from "../apercuImage";

function Gestion() {
  const [ecoles, setEcoles] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [liste, setListe] = useState([]);
  const [choix, setChoix] = useState({ ecole: "", filiere: "", niveau: "" });
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const signaler = (e) => setErreur(e.message);
  const charger = () => api("/epreuves").then(setListe).catch(signaler);

  useEffect(() => {
    api("/ecoles").then(setEcoles).catch(signaler);
    charger();
  }, []);

  useEffect(() => {
    setFilieres([]);
    if (choix.ecole) {
      api(`/ecoles/${choix.ecole}/filieres`).then(setFilieres).catch(signaler);
    }
  }, [choix.ecole]);

  const niveaux = filieres.find((f) => f._id === choix.filiere)?.niveaux || [];

  async function ajouter(e) {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const donnees = new FormData(formulaire);
    if (!donnees.get("corrige")?.size) donnees.delete("corrige");

    setErreur("");
    setMessage("");
    setEnvoi(true);
    try {
      donnees.append("apercu", await creerApercu(donnees.get("epreuve")), "apercu.jpg");
      await api("/epreuves", donnees);
      setMessage("Épreuve ajoutée");
      formulaire.elements.matiere.value = "";
      formulaire.elements.epreuve.value = "";
      formulaire.elements.corrige.value = "";
      await charger();
    } catch (err) {
      signaler(err);
    } finally {
      setEnvoi(false);
    }
  }
    async function ouvrir(id, corrige) {
    setErreur("");
    // L'onglet est ouvert tout de suite pour ne pas être bloqué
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

  async function supprimer(id) {
    if (!window.confirm("Supprimer cette épreuve ?")) return;
    setErreur("");
    setMessage("");
    try {
      await api(`/epreuves/${id}`, undefined, "DELETE");
      await charger();
    } catch (err) {
      signaler(err);
    }
  }

  return (
    <div className="panneaux">
      <section className="panneau">
        <h2>Ajouter une épreuve</h2>
        <form onSubmit={ajouter}>
          <label>École
            <select name="ecole" value={choix.ecole} required
              onChange={(e) => setChoix({ ecole: e.target.value, filiere: "", niveau: "" })}>
              <option value="">Choisir</option>
              {ecoles.map((x) => <option key={x._id} value={x._id}>{x.nom}</option>)}
            </select>
          </label>
          <label>Filière
            <select name="filiere" value={choix.filiere} required
              onChange={(e) => setChoix({ ...choix, filiere: e.target.value, niveau: "" })}>
              <option value="">Choisir</option>
              {filieres.map((x) => <option key={x._id} value={x._id}>{x.nom}</option>)}
            </select>
          </label>
          <label>Niveau
            <select name="niveau" value={choix.niveau} required
              onChange={(e) => setChoix({ ...choix, niveau: e.target.value })}>
              <option value="">Choisir</option>
              {niveaux.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label>Matière <input name="matiere" required /></label>
          <label>Année
            <input name="annee" type="number" min="2000" defaultValue="2026" required />
          </label>
                    <label>Type
            <select name="type" required defaultValue="">
              <option value="">Choisir</option>
              {Object.entries(TYPES).map(([v, nom]) => <option key={v} value={v}>{nom}</option>)}
            </select>
          </label>
          <label>Semestre
            <select name="semestre" required defaultValue="">
              <option value="">Choisir</option>
              <option value="1">Semestre 1</option>
              <option value="2">Semestre 2</option>
            </select>
          </label>
          <label>Épreuve (PDF, 5 Mo maximum)
            <input name="epreuve" type="file" accept="application/pdf" required />
          </label>
          <label>Corrigé (facultatif)
            <input name="corrige" type="file" accept="application/pdf" />
          </label>
          {erreur && <p className="erreur">{erreur}</p>}
          {message && <p className="statut"><CircleCheck size={16} /> {message}</p>}
          <button disabled={envoi}>{envoi ? "Envoi..." : "Ajouter l'épreuve"}</button>
        </form>
      </section>

      <section className="panneau">
        <h2>Épreuves ({liste.length})</h2>
        {liste.length === 0 && <p>Aucune épreuve pour l'instant.</p>}
                {liste.map((x) => (
          <div className="ligne" key={x.id}>
            <Miniature id={x.id} onClick={() => ouvrir(x.id)} />
            <div className="infos">
              <strong>{x.matiere} - {x.niveau} - {x.annee}</strong>
              <div>{x.ecole?.nom}</div>
              <div>{precision(x)}</div>
              <div>{x.filiere?.nom} · {Math.ceil(x.taille / 1024)} Ko</div>
              <div className="statut"><CircleCheck size={16} /> Validée</div>
              <div className="actions">
                <button type="button" onClick={() => ouvrir(x.id)}>Voir</button>
                {x.tailleCorrige && (
                  <button type="button" onClick={() => ouvrir(x.id, true)}>Corrigé</button>
                )}
              </div>
            </div>
            <button className="danger" onClick={() => supprimer(x.id)} aria-label="Supprimer">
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
        ? <Gestion />
        : <Navigate to="/tableau-de-bord" replace />}
    </Gabarit>
  );
}