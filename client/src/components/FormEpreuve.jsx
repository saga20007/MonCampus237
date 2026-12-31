import { useEffect, useState } from "react";
import { api } from "../api";
import { TYPES } from "../types";
import { creerApercu } from "../apercuImage";

export default function FormEpreuve({ user, titre, onAjoute }) {
  const libre = user.role === "admin";
  const [ecoles, setEcoles] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [choix, setChoix] = useState({
    ecole: libre ? "" : user.ecole, filiere: libre ? "" : user.filiere, niveau: "",
  });
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    api("/ecoles").then(setEcoles).catch((e) => setErreur(e.message));
  }, []);

  useEffect(() => {
    setFilieres([]);
    if (choix.ecole) {
      api(`/ecoles/${choix.ecole}/filieres`).then(setFilieres).catch((e) => setErreur(e.message));
    }
  }, [choix.ecole]);

  const filiere = filieres.find((f) => f._id === choix.filiere);

  async function envoyer(e) {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const donnees = new FormData(formulaire);
    donnees.set("ecole", choix.ecole);
    donnees.set("filiere", choix.filiere);
    if (!donnees.get("corrige")?.size) donnees.delete("corrige");

    setErreur("");
    setMessage("");
    setEnvoi(true);
    try {
      donnees.append("apercu", await creerApercu(donnees.get("epreuve")), "apercu.jpg");
      await api("/epreuves", donnees);
      setMessage(user.role === "etudiant" ? "Envoyée, en attente de validation" : "Épreuve ajoutée");
      ["matiere", "epreuve", "corrige"].forEach((n) => { formulaire.elements[n].value = ""; });
      onAjoute();
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <section className="panneau">
      <h2>{titre}</h2>
      <form onSubmit={envoyer}>
        {libre ? (
          <>
            <label>École
              <select required value={choix.ecole}
                onChange={(e) => setChoix({ ecole: e.target.value, filiere: "", niveau: "" })}>
                <option value="">Choisir</option>
                {ecoles.map((x) => <option key={x._id} value={x._id}>{x.nom}</option>)}
              </select>
            </label>
            <label>Filière
              <select required value={choix.filiere}
                onChange={(e) => setChoix({ ...choix, filiere: e.target.value, niveau: "" })}>
                <option value="">Choisir</option>
                {filieres.map((x) => <option key={x._id} value={x._id}>{x.nom}</option>)}
              </select>
            </label>
          </>
        ) : (
          <p>Filière : <strong>{filiere?.nom}</strong></p>
        )}
        <label>Niveau
          <select name="niveau" required value={choix.niveau}
            onChange={(e) => setChoix({ ...choix, niveau: e.target.value })}>
            <option value="">Choisir</option>
            {filiere?.niveaux.map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label>Matière <input name="matiere" required /></label>
        <label>Année
          <input name="annee" type="number" min="2000" defaultValue={new Date().getFullYear()} required />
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
        {message && <p className="statut">{message}</p>}
        <button disabled={envoi}>{envoi ? "Envoi..." : "Envoyer"}</button>
      </form>
    </section>
  );
}