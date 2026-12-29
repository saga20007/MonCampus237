const router = require("express").Router();
const mongoose = require("mongoose");
const Ecole = require("../models/Ecole");
const Filiere = require("../models/Filiere");

router.get("/", async (req, res) => {
  res.json(await Ecole.find().sort("nom"));
});

router.get("/:id/filieres", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Identifiant invalide" });
  }
  res.json(await Filiere.find({ ecole: req.params.id }).sort("nom"));
});

module.exports = router;