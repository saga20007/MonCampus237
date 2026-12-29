const mongoose = require("mongoose");

const filiereSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    ecole: { type: mongoose.Schema.Types.ObjectId, ref: "Ecole", required: true },
    niveaux: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

// Une même école ne peut pas avoir deux fois la même filière
filiereSchema.index({ ecole: 1, nom: 1 }, { unique: true });

module.exports = mongoose.model("Filiere", filiereSchema);