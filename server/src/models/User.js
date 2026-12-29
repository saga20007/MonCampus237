const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    motDePasse: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["etudiant", "responsable", "admin"],
      default: "etudiant",
    },
    ecole: { type: mongoose.Schema.Types.ObjectId, ref: "Ecole", required: true },
    filiere: { type: mongoose.Schema.Types.ObjectId, ref: "Filiere", required: true },
    niveau: { type: String, required: true },
        favoris: [{ type: mongoose.Schema.Types.ObjectId, ref: "Epreuve" }],
    recentes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Epreuve" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);