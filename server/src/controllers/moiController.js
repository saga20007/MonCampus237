const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Epreuve = require("../models/Epreuve");
const Filiere = require("../models/Filiere");
const Question = require("../models/Question");
const { publique } = require("./epreuveController");
const { perimetre, filtreGestion } = require("../droits");

// Comptes de l'administration : ni filière ni niveau
const ADMINISTRATION = ["admin", "responsable_ecole"];

// Renvoie les épreuves dans l'ordre des identifiants reçus
async function epreuvesDans(ids) {
  const liste = await Epreuve.find({ _id: { $in: ids }, statut: "validee" })
    .populate("ecole", "nom")
    .populate("filiere", "nom");
  return ids
    .map((id) => liste.find((e) => e._id.equals(id)))
    .filter(Boolean)
    .map(publique);
}

// Identifiants des épreuves publiées que le compte suit
const idsSuivis = (user) =>
  Epreuve.find({ ...perimetre(user), statut: "validee" }).distinct("_id");

const resume = (q) => ({
  id: q._id,
  texte: q.texte,
  auteur: q.auteur?.nom || "Compte supprimé",
  date: q.createdAt,
  epreuveId: q.epreuve._id,
  epreuve: `${q.epreuve.matiere} - ${q.epreuve.niveau} - ${q.epreuve.annee}`,
  reponses: q.reponses.length,
});

const lireQuestions = (filtre, limite) =>
  Question.find(filtre)
    .sort({ createdAt: -1 })
    .limit(limite)
    .populate("auteur", "nom")
    .populate("epreuve", "matiere niveau annee");

exports.tableauDeBord = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

  const ids = await idsSuivis(user);
  const questions = await lireQuestions({ epreuve: { $in: ids } }, 5);

  let gestion = null;
  if (ADMINISTRATION.includes(user.role)) {
    const portee = filtreGestion(user);
    gestion = {
      epreuves: await Epreuve.countDocuments({ ...portee, statut: "validee" }),
      attente: await Epreuve.countDocuments({ ...portee, statut: "en_attente" }),
      signales: await Question.countDocuments({
        epreuve: { $in: ids },
        $or: [
          { "signalePar.0": { $exists: true } },
          { "reponses.signalePar.0": { $exists: true } },
        ],
      }),
      etudiants: await User.countDocuments({ ...perimetre(user), role: "etudiant" }),
    };
  }

  res.json({
    gestion,
    favoris: await epreuvesDans(user.favoris),
    recentes: await epreuvesDans(user.recentes.slice(0, 5)),
    questions: questions.filter((q) => q.epreuve).map(resume),
  });
};

exports.listerFavoris = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json(user?.favoris || []);
};

exports.basculerFavori = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id) || !(await Epreuve.exists({ _id: id }))) {
    return res.status(404).json({ message: "Épreuve introuvable" });
  }
  const dejaFavori = await User.exists({ _id: req.user.id, favoris: id });
  await User.updateOne(
    { _id: req.user.id },
    dejaFavori ? { $pull: { favoris: id } } : { $addToSet: { favoris: id } }
  );
  res.json({ favori: !dejaFavori });
};

exports.modifierProfil = async (req, res) => {
  const { nom, filiere, niveau } = req.body || {};
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });
  if (typeof nom !== "string" || !nom.trim()) {
    return res.status(400).json({ message: "Le nom est obligatoire" });
  }

  if (!ADMINISTRATION.includes(user.role)) {
    const choix = mongoose.isValidObjectId(filiere)
      ? await Filiere.findOne({ _id: filiere, ecole: user.ecole })
      : null;
    if (!choix || !choix.niveaux.includes(niveau)) {
      return res.status(400).json({ message: "Filière ou niveau incorrect" });
    }
    // Un responsable de filière ne peut pas changer de filière lui-même
    if (user.role === "responsable" && String(user.filiere) !== filiere) {
      return res.status(403).json({ message: "Demande à l'administrateur de changer ta filière" });
    }
    user.set({ filiere, niveau });
  }

  user.nom = nom.trim();
  await user.save();
  res.json({ message: "Profil mis à jour" });
};

exports.changerMotDePasse = async (req, res) => {
  const { ancien, nouveau } = req.body || {};
  if (typeof ancien !== "string" || typeof nouveau !== "string" || nouveau.length < 8) {
    return res.status(400).json({ message: "Nouveau mot de passe : 8 caractères minimum" });
  }

  const user = await User.findById(req.user.id).select("+motDePasse");
  if (!user || !(await bcrypt.compare(ancien, user.motDePasse))) {
    return res.status(400).json({ message: "Ancien mot de passe incorrect" });
  }

  user.motDePasse = await bcrypt.hash(nouveau, 10);
  await user.save();
  res.json({ message: "Mot de passe modifié" });
};

exports.listerQuestions = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

  const filtre = { epreuve: { $in: await idsSuivis(user) } };
  if (req.query.vue === "miennes") filtre.auteur = user._id;
  if (req.query.vue === "sans-reponse") filtre.reponses = { $size: 0 };

  const liste = await lireQuestions(filtre, 50);
  res.json(liste.filter((q) => q.epreuve).map(resume));
};