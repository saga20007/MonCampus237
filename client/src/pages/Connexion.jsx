import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import CadreAuth from "../components/CadreAuth";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { Champ, ChampMotDePasse } from "../components/Champ";

export default function Connexion() {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const navigate = useNavigate();

  async function envoyer(e) {
    e.preventDefault();
    setErreur("");
    setEnvoi(true);
    try {
      const { token } = await api("/auth/login", { email, motDePasse });
      localStorage.setItem("token", token);
      navigate(sessionStorage.getItem("recherche") !== null ? "/epreuves" : "/tableau-de-bord");
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnvoi(false);
    }
  }

    return (
    <CadreAuth titre="Se connecter" sousTitre="Content de te revoir">
      <form onSubmit={envoyer}>
        <Champ icone={Mail}>
          <input type="email" placeholder="E-mail" aria-label="E-mail" value={email}
            onChange={(e) => setEmail(e.target.value)} required />
        </Champ>
        <ChampMotDePasse icone={Lock} texte="Mot de passe" value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)} />
        {erreur && <p className="erreur">{erreur}</p>}
        <button className="principal" disabled={envoi}>
          {envoi ? "Connexion..." : "Se connecter"} <ArrowRight size={18} />
        </button>
      </form>
      <p>Pas encore de compte ? <Link to="/inscription">S'inscrire</Link></p>
    </CadreAuth>
  );
}