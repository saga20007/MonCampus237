const mongoose = require("mongoose");
const User = require("../models/User");
const Epreuve = require("../models/Epreuve");
const Question = require("../models/Question");
const { publique } = require("./epreuveController");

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

exports.tableauDeBord = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });

  const ids = await Epreuve.find({ filiere: user.filiere }).distinct("_id");
  const questions = await Question.find({ epreuve: { $in: ids } })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("auteur", "nom")
    .populate("epreuve", "matiere niveau annee");

  res.json({
    favoris: await epreuvesDans(user.favoris),
    recentes: await epreuvesDans(user.recentes.slice(0, 5)),
    questions: questions
      .filter((q) => q.epreuve)
      .map((q) => ({
        id: q._id,
        texte: q.texte,
        auteur: q.auteur?.nom || "Compte supprimé",
        epreuveId: q.epreuve._id,
        epreuve: `${q.epreuve.matiere} - ${q.epreuve.niveau} - ${q.epreuve.annee}`,
        reponses: q.reponses.length,
      })),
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