import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import CadreAuth from "../components/CadreAuth";
import { ArrowRight, BookOpen, Layers, Lock, Mail, School, User } from "lucide-react";
import { Champ, ChampMotDePasse } from "../components/Champ";

const vide = {
  nom: "", email: "", ecole: "", filiere: "",
  niveau: "", motDePasse: "", confirmation: "",
};

export default function Inscription() {
  const [form, setForm] = useState(vide);
  const [ecoles, setEcoles] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api("/ecoles").then(setEcoles).catch((e) => setErreur(e.message));
  }, []);

  useEffect(() => {
    setFilieres([]);
    if (!form.ecole) return;
    let actif = true;
    api(`/ecoles/${form.ecole}/filieres`)
      .then((liste) => actif && setFilieres(liste))
      .catch((e) => actif && setErreur(e.message));
    return () => { actif = false; };
  }, [form.ecole]);

  const niveaux = filieres.find((f) => f._id === form.filiere)?.niveaux || [];

  function changer(e) {
    const { name, value } = e.target;
    setForm((ancien) => {
      const nouveau = { ...ancien, [name]: value };
      if (name === "ecole") { nouveau.filiere = ""; nouveau.niveau = ""; }
      if (name === "filiere") nouveau.niveau = "";
      return nouveau;
    });
  }

  async function envoyer(e) {
    e.preventDefault();
    setErreur("");
    const { confirmation, ...donnees } = form;
    if (confirmation !== donnees.motDePasse) {
      return setErreur("Les mots de passe sont différents");
    }
    setEnvoi(true);
    try {
      const { token } = await api("/auth/register", donnees);
      localStorage.setItem("token", token);
      navigate("/tableau-de-bord");
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnvoi(false);
    }
  }

    return (
    <CadreAuth titre="Créer un compte" sousTitre="Rejoins notre communauté étudiante">
      <form onSubmit={envoyer}>
        <Champ icone={User}>
          <input name="nom" placeholder="Nom complet" aria-label="Nom complet"
            value={form.nom} onChange={changer} required />
        </Champ>
        <Champ icone={Mail}>
          <input name="email" type="email" placeholder="E-mail" aria-label="E-mail"
            value={form.email} onChange={changer} required />
        </Champ>
        <Champ icone={School}>
          <select name="ecole" aria-label="École" value={form.ecole} onChange={changer} required>
            <option value="">Sélectionner une école</option>
            {ecoles.map((x) => <option key={x._id} value={x._id}>{x.nom}</option>)}
          </select>
        </Champ>
        <Champ icone={BookOpen}>
          <select name="filiere" aria-label="Filière" value={form.filiere} onChange={changer} required>
            <option value="">Sélectionner une filière</option>
            {filieres.map((x) => <option key={x._id} value={x._id}>{x.nom}</option>)}
          </select>
        </Champ>
        <Champ icone={Layers}>
          <select name="niveau" aria-label="Niveau" value={form.niveau} onChange={changer} required>
            <option value="">Sélectionner un niveau</option>
            {niveaux.map((n) => <option key={n}>{n}</option>)}
          </select>
        </Champ>
        <ChampMotDePasse icone={Lock} texte="Mot de passe" name="motDePasse"
          minLength={8} value={form.motDePasse} onChange={changer} />
        <ChampMotDePasse icone={Lock} texte="Confirmer le mot de passe" name="confirmation"
          value={form.confirmation} onChange={changer} />
        {erreur && <p className="erreur">{erreur}</p>}
        <button className="principal" disabled={envoi}>
          {envoi ? "Envoi..." : "S'inscrire"} <ArrowRight size={18} />
        </button>
      </form>
      <p>Déjà un compte ? <Link to="/connexion">Se connecter</Link></p>
    </CadreAuth>
  );
}