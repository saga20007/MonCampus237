import { useEffect, useState } from "react";
import { api } from "../api";
import Gabarit from "../components/Gabarit";

function Contenu({ user }) {
  const [infos, setInfos] = useState({
    nom: user.nom, filiere: user.filiere, niveau: user.niveau,
  });
  const [passe, setPasse] = useState({ ancien: "", nouveau: "", confirmation: "" });
  const [ecole, setEcole] = useState("");
  const [filieres, setFilieres] = useState([]);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api("/ecoles")
      .then((l) => setEcole(l.find((e) => e._id === user.ecole)?.nom || ""))
      .catch((e) => setErreur(e.message));
    api(`/ecoles/${user.ecole}/filieres`)
      .then(setFilieres)
      .catch((e) => setErreur(e.message));
  }, [user.ecole]);

  const niveaux = filieres.find((f) => f._id === infos.filiere)?.niveaux || [];

  async function envoyer(chemin, corps, methode) {
    setMessage("");
    setErreur("");
    try {
      const reponse = await api(chemin, corps, methode);
      setMessage(reponse.message);
      return true;
    } catch (e) {
      setErreur(e.message);
      return false;
    }
  }

  function enregistrer(e) {
    e.preventDefault();
    envoyer("/moi/profil", infos, "PATCH");
  }

  async function changerPasse(e) {
    e.preventDefault();
    if (passe.nouveau !== passe.confirmation) {
      setMessage("");
      return setErreur("Les nouveaux mots de passe sont différents");
    }
    const { ancien, nouveau } = passe;
    if (await envoyer("/moi/mot-de-passe", { ancien, nouveau })) {
      setPasse({ ancien: "", nouveau: "", confirmation: "" });
    }
  }

  const saisirPasse = (nom, libelle) => (
    <label>{libelle}
      <input type="password" required value={passe[nom]}
        onChange={(e) => setPasse({ ...passe, [nom]: e.target.value })} />
    </label>
  );

  return (
    <div>
      <h1>Mon profil</h1>
      {message && <p className="statut">{message}</p>}
      {erreur && <p className="erreur">{erreur}</p>}

      <div className="panneaux">
        <section className="panneau">
          <h2>Mes informations</h2>
          <p>{user.email}<br />{ecole}</p>
          <form onSubmit={enregistrer}>
            <label>Nom complet
              <input required value={infos.nom}
                onChange={(e) => setInfos({ ...infos, nom: e.target.value })} />
            </label>
            <label>Filière
              <select required value={infos.filiere}
                onChange={(e) => setInfos({ ...infos, filiere: e.target.value, niveau: "" })}>
                <option value="">Choisir</option>
                {filieres.map((f) => <option key={f._id} value={f._id}>{f.nom}</option>)}
              </select>
            </label>
            <label>Niveau
              <select required value={infos.niveau}
                onChange={(e) => setInfos({ ...infos, niveau: e.target.value })}>
                <option value="">Choisir</option>
                {niveaux.map((n) => <option key={n}>{n}</option>)}
              </select>
            </label>
            <button>Enregistrer</button>
          </form>
        </section>

        <section className="panneau">
          <h2>Mon mot de passe</h2>
          <form onSubmit={changerPasse}>
            {saisirPasse("ancien", "Mot de passe actuel")}
            {saisirPasse("nouveau", "Nouveau mot de passe")}
            {saisirPasse("confirmation", "Confirmer le nouveau")}
            <button>Changer le mot de passe</button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default function Profil() {
  return <Gabarit>{(user) => <Contenu user={user} />}</Gabarit>;
}