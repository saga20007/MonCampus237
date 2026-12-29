const mongoose = require("mongoose");
const Question = require("../models/Question");
const Epreuve = require("../models/Epreuve");

const lireTexte = (req) => {
  const t = req.body?.texte;
  return typeof t === "string" && t.trim() && t.trim().length <= 1000 ? t.trim() : null;
};

const trouver = (Modele, id) => (mongoose.isValidObjectId(id) ? Modele.findById(id) : null);

function publique(message, user) {
  const moderateur = ["admin", "responsable"].includes(user.role);
  return {
    id: message._id,
    texte: message.texte,
    auteur: message.auteur?.nom || "Compte supprimé",
    date: message.createdAt,
    signale: message.signalePar.some((id) => String(id) === user.id),
    signalements: moderateur ? message.signalePar.length : 0,
  };
}

exports.lister = async (req, res) => {
  if (!(await trouver(Epreuve, req.params.id))) {
    return res.status(404).json({ message: "Épreuve introuvable" });
  }
  const liste = await Question.find({ epreuve: req.params.id })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("auteur", "nom")
    .populate("reponses.auteur", "nom");

  res.json(liste.map((q) => ({
    ...publique(q, req.user),
    reponses: q.reponses.map((r) => publique(r, req.user)),
  })));
};

exports.poser = async (req, res) => {
  const texte = lireTexte(req);
  if (!texte) return res.status(400).json({ message: "Message vide ou trop long" });
  if (!(await trouver(Epreuve, req.params.id))) {
    return res.status(404).json({ message: "Épreuve introuvable" });
  }
  await Question.create({ epreuve: req.params.id, auteur: req.user.id, texte });
  res.status(201).json({ message: "Question publiée" });
};

exports.repondre = async (req, res) => {
  const texte = lireTexte(req);
  if (!texte) return res.status(400).json({ message: "Message vide ou trop long" });
  const question = await trouver(Question, req.params.id);
  if (!question) return res.status(404).json({ message: "Question introuvable" });
  question.reponses.push({ auteur: req.user.id, texte });
  await question.save();
  res.status(201).json({ message: "Réponse publiée" });
};

exports.signaler = async (req, res) => {
  const question = await trouver(Question, req.params.id);
  const cible = req.body?.reponse ? question?.reponses.id(req.body.reponse) : question;
  if (!cible) return res.status(404).json({ message: "Message introuvable" });
  cible.signalePar.addToSet(req.user.id);
  await question.save();
  res.json({ message: "Message signalé" });
};

exports.supprimer = async (req, res) => {
  const question = await trouver(Question, req.params.id);
  if (!question) return res.status(404).json({ message: "Question introuvable" });

  const epreuve = await Epreuve.findById(question.epreuve);
  if (req.compte.role === "responsable"
      && String(req.compte.filiere) !== String(epreuve?.filiere)) {
    return res.status(403).json({ message: "Ce n'est pas ta filière" });
  }

  const { reponseId } = req.params;
  if (reponseId) {
    question.reponses.pull(reponseId);
    await question.save();
  } else {
    await question.deleteOne();
  }
  res.json({ message: "Message supprimé" });
};