import { useEffect, useState } from "react";
import { Flag, Send, Trash2 } from "lucide-react";
import { api } from "../api";

function Message({ m, onSignaler, onSupprimer }) {
  return (
    <div>
      <strong>{m.auteur}</strong>{" "}
      <small>{new Date(m.date).toLocaleDateString("fr-FR")}</small>
      <p className="texte-message">{m.texte}</p>
      <div className="outils">
        <button type="button" onClick={onSignaler} disabled={m.signale}>
          <Flag size={14} /> {m.signale ? "Signalé" : "Signaler"}
        </button>
        {onSupprimer && (
          <button type="button" onClick={onSupprimer}>
            <Trash2 size={14} /> Supprimer
          </button>
        )}
        {m.signalements > 0 && <span className="erreur">{m.signalements} signalement(s)</span>}
      </div>
    </div>
  );
}

function Saisie({ indication, onEnvoyer }) {
  const [texte, setTexte] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function soumettre(e) {
    e.preventDefault();
    if (!texte.trim()) return;
    setEnvoi(true);
    if (await onEnvoyer(texte)) setTexte("");
    setEnvoi(false);
  }

  return (
    <form onSubmit={soumettre} className="saisie">
      <textarea aria-label={indication} placeholder={indication} maxLength={1000}
        rows={2} value={texte} onChange={(e) => setTexte(e.target.value)} />
      <button disabled={envoi} aria-label="Envoyer"><Send size={18} /></button>
    </form>
  );
}

export default function Questions({ epreuveId, user }) {
  const [liste, setListe] = useState([]);
  const [erreur, setErreur] = useState("");
  const moderateur = ["admin", "responsable"].includes(user.role);

  const charger = () =>
    api(`/epreuves/${epreuveId}/questions`).then(setListe).catch((e) => setErreur(e.message));

  useEffect(() => { charger(); }, [epreuveId]);

  async function agir(chemin, corps, methode) {
    setErreur("");
    try {
      await api(chemin, corps, methode);
      await charger();
      return true;
    } catch (e) {
      setErreur(e.message);
      return false;
    }
  }

  const supprimer = (chemin) =>
    window.confirm("Supprimer ce message ?") && agir(chemin, undefined, "DELETE");

  return (
    <section className="panneau questions">
      <h2>Questions ({liste.length})</h2>
      <Saisie indication="Pose ta question..."
        onEnvoyer={(texte) => agir(`/epreuves/${epreuveId}/questions`, { texte })} />
      {erreur && <p className="erreur">{erreur}</p>}
      {liste.length === 0 && <p>Sois le premier à poser une question.</p>}

      {liste.map((q) => (
        <article key={q.id} className="question">
          <Message m={q}
            onSignaler={() => agir(`/questions/${q.id}/signaler`, {})}
            onSupprimer={moderateur ? () => supprimer(`/questions/${q.id}`) : null} />
          <div className="reponses">
            {q.reponses.map((r) => (
              <Message key={r.id} m={r}
                onSignaler={() => agir(`/questions/${q.id}/signaler`, { reponse: r.id })}
                onSupprimer={moderateur
                  ? () => supprimer(`/questions/${q.id}/reponses/${r.id}`) : null} />
            ))}
            <Saisie indication="Répondre..."
              onEnvoyer={(texte) => agir(`/questions/${q.id}/reponses`, { texte })} />
          </div>
        </article>
      ))}
    </section>
  );
}