import { useEffect, useState } from "react";
import { Download, Eye, FileText, Search, SlidersHorizontal } from "lucide-react";
import { api, chargerFichier } from "../api";
import Gabarit from "../components/Gabarit";
import "../epreuves.css";
import Miniature from "../components/Miniature";
import { Link } from "react-router-dom";

function Liste({ user }) {
  const [filtres, setFiltres] = useState({
    ecole: user.ecole, filiere: user.filiere, niveau: "", matiere: "", annee: "",
  });
  const [ecoles, setEcoles] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [liste, setListe] = useState(null);
  const [erreur, setErreur] = useState("");
  const [ouvert, setOuvert] = useState(false);

  const changer = (nom, valeur) => setFiltres((f) => ({ ...f, [nom]: valeur }));
  const niveaux = filieres.find((f) => f._id === filtres.filiere)?.niveaux
    || [...new Set(filieres.flatMap((f) => f.niveaux))];

  useEffect(() => {
    api("/ecoles").then(setEcoles).catch((e) => setErreur(e.message));
  }, []);

  useEffect(() => {
    let actif = true;
    setFilieres([]);
    if (filtres.ecole) {
      api(`/ecoles/${filtres.ecole}/filieres`)
        .then((d) => actif && setFilieres(d))
        .catch((e) => actif && setErreur(e.message));
    }
    return () => { actif = false; };
  }, [filtres.ecole]);

  // Petite attente pour ne pas envoyer une demande à chaque lettre tapée
  useEffect(() => {
    let actif = true;
    const attente = setTimeout(() => {
      const params = new URLSearchParams(Object.entries(filtres).filter(([, v]) => v));
      api(`/epreuves?${params}`)
        .then((d) => { if (actif) { setListe(d); setErreur(""); } })
        .catch((e) => actif && setErreur(e.message));
    }, 300);
    return () => { actif = false; clearTimeout(attente); };
  }, [filtres]);

  async function voir(id) {
    const onglet = window.open("", "_blank");
    try {
      const url = URL.createObjectURL(await chargerFichier(id));
      if (onglet) onglet.location = url;
      else setErreur("Autorise les fenêtres pop-up pour ce site");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) {
      onglet?.close();
      setErreur(e.message);
    }
  }

  async function telecharger(x, corrige) {
    try {
      const url = URL.createObjectURL(await chargerFichier(x.id, corrige));
      const lien = document.createElement("a");
      lien.href = url;
      lien.download = `${corrige ? "corrige" : "epreuve"}-${x.matiere}-${x.annee}.pdf`;
      lien.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setErreur(e.message);
    }
  }

  return (
    <div>
      <h1>Nos épreuves</h1>

      <div className="recherche">
        <Search size={20} />
        <input aria-label="Matière" placeholder="Rechercher une matière..."
          value={filtres.matiere} onChange={(e) => changer("matiere", e.target.value)} />
      </div>

      <button className="ouvre-filtres" onClick={() => setOuvert(!ouvert)}>
        <SlidersHorizontal size={18} /> Filtres
      </button>

      <div className={ouvert ? "filtres ouvert" : "filtres"}>
        <select aria-label="École" value={filtres.ecole}
          onChange={(e) => setFiltres((f) => ({ ...f, ecole: e.target.value, filiere: "", niveau: "" }))}>
          <option value="">Toutes les écoles</option>
          {ecoles.map((x) => <option key={x._id} value={x._id}>{x.nom}</option>)}
        </select>
        <select aria-label="Filière" value={filtres.filiere}
          onChange={(e) => setFiltres((f) => ({ ...f, filiere: e.target.value, niveau: "" }))}>
          <option value="">Toutes les filières</option>
          {filieres.map((x) => <option key={x._id} value={x._id}>{x.nom}</option>)}
        </select>
        <select aria-label="Niveau" value={filtres.niveau}
          onChange={(e) => changer("niveau", e.target.value)}>
          <option value="">Tous les niveaux</option>
          {niveaux.map((n) => <option key={n}>{n}</option>)}
        </select>
        <input aria-label="Année" type="number" placeholder="Toutes les années"
          value={filtres.annee} onChange={(e) => changer("annee", e.target.value)} />
      </div>

      {erreur && <p className="erreur">{erreur}</p>}
      {!liste && !erreur && <p>Chargement...</p>}
      {liste?.length === 0 && <p>Aucune épreuve pour ces filtres.</p>}

      <div className="cartes">
        {liste?.map((x) => (
          <article className="carte" key={x.id}>
            <Miniature id={x.id} taille={450} className="grande" onClick={() => voir(x.id)} />
            <h3>{x.matiere}</h3>
            <p>{x.niveau} · {x.annee}</p>
            <p>{x.filiere?.nom}</p>
            <p>{Math.ceil(x.taille / 1024)} Ko</p>
            <Link to={`/epreuves/${x.id}`}>Détail et questions</Link>
            <div className="carte-actions">
              <button className="clair" onClick={() => voir(x.id)}>
                <Eye size={18} /> Voir
              </button>
              <button onClick={() => telecharger(x)}>
                <Download size={18} /> Télécharger
              </button>
              {x.tailleCorrige && (
                <button className="clair" onClick={() => telecharger(x, true)}>
                  <Download size={18} /> Corrigé
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function Epreuves() {
  return <Gabarit>{(user) => <Liste user={user} />}</Gabarit>;
}