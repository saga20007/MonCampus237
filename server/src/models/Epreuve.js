const mongoose = require("mongoose");

const fichierSchema = new mongoose.Schema(
  { nom: String, taille: Number },
  { _id: false }
);

const epreuveSchema = new mongoose.Schema(
  {
    ecole: { type: mongoose.Schema.Types.ObjectId, ref: "Ecole", required: true },
    filiere: { type: mongoose.Schema.Types.ObjectId, ref: "Filiere", required: true },
    niveau: { type: String, required: true },
    matiere: { type: String, required: true, trim: true },
    annee: { type: Number, required: true },
    type: { type: String, enum: ["controle", "examen", "rattrapage", "td"], required: true },
    semestre: { type: Number, enum: [1, 2], required: true },
    fichier: { type: fichierSchema, required: true },
    corrige: fichierSchema,
    apercu: String,
    statut: { type: String, enum: ["en_attente", "validee"], default: "en_attente" },
    ajoutePar: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

epreuveSchema.index({ ecole: 1, filiere: 1, niveau: 1, matiere: 1, annee: -1 });

module.exports = mongoose.model("Epreuve", epreuveSchema);