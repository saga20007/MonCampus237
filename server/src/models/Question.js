const mongoose = require("mongoose");

const auteur = { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true };
const texte = { type: String, required: true, trim: true, maxlength: 1000 };
const signalePar = [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }];

const reponseSchema = new mongoose.Schema({ auteur, texte, signalePar }, { timestamps: true });

const questionSchema = new mongoose.Schema(
  {
    epreuve: { type: mongoose.Schema.Types.ObjectId, ref: "Epreuve", required: true, index: true },
    auteur,
    texte,
    signalePar,
    reponses: [reponseSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);