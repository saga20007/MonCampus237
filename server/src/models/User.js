const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    motDePasse: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["etudiant", "responsable", "responsable_ecole", "admin"],
      default: "etudiant",
    },
    ecole: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ecole",
      required: function () { return this.role !== "admin"; },
    },
    filiere: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Filiere",
      required: function () { return ["etudiant", "responsable"].includes(this.role); },
    },
    niveau: {
      type: String,
      required: function () { return ["etudiant", "responsable"].includes(this.role); },
    },

    recentes: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Epreuve" }],
      default: [],
    },

    favoris: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Epreuve" }],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);