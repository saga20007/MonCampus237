const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const Filiere = require("../models/Filiere");

const creerJeton = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

const profil = (user) => ({
  id: user._id,
  nom: user.nom,
  email: user.email,
  role: user.role,
  ecole: user.ecole,
  filiere: user.filiere,
  niveau: user.niveau,
});

exports.inscription = async (req, res) => {
  const { nom, email, motDePasse, ecole, filiere, niveau } = req.body || {};
  const champs = [nom, email, motDePasse, ecole, filiere, niveau];

  if (champs.some((c) => typeof c !== "string" || !c.trim())) {
    return res.status(400).json({ message: "Tous les champs sont obligatoires" });
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: "Adresse e-mail invalide" });
  }
  if (motDePasse.length < 8) {
    return res.status(400).json({ message: "Mot de passe : 8 caractères minimum" });
  }
  if (!mongoose.isValidObjectId(ecole) || !mongoose.isValidObjectId(filiere)) {
    return res.status(400).json({ message: "École ou filière invalide" });
  }

  const choix = await Filiere.findOne({ _id: filiere, ecole });
  if (!choix || !choix.niveaux.includes(niveau)) {
    return res.status(400).json({ message: "Filière ou niveau incorrect pour cette école" });
  }

  if (await User.exists({ email: email.trim().toLowerCase() })) {
    return res.status(409).json({ message: "Cet e-mail est déjà utilisé" });
  }

  const hache = await bcrypt.hash(motDePasse, 10);
  // Le rôle n'est jamais pris dans la requête : tout nouveau compte est "etudiant"
  const user = await User.create({ nom, email, motDePasse: hache, ecole, filiere, niveau });

  res.status(201).json({ token: creerJeton(user), user: profil(user) });
};

exports.connexion = async (req, res) => {
  const { email, motDePasse } = req.body || {};

  if (typeof email !== "string" || typeof motDePasse !== "string") {
    return res.status(400).json({ message: "E-mail et mot de passe obligatoires" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+motDePasse");
  if (!user || !(await bcrypt.compare(motDePasse, user.motDePasse))) {
    return res.status(401).json({ message: "E-mail ou mot de passe incorrect" });
  }

  res.json({ token: creerJeton(user), user: profil(user) });
};

exports.moi = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });
  res.json({ user: profil(user) });
};