const path = require("path");
const mongoose = require("mongoose");
const { dossier } = require("../middlewares/upload");
const router = require("express").Router();
const Epreuve = require("../models/Epreuve");

router.get("/dernieres", async (req, res) => {
  const liste = await Epreuve.find({ statut: "validee" })
    .sort({ createdAt: -1 })
    .limit(4)
    .select("matiere niveau annee createdAt");
  res.json(liste);
});
router.get("/apercu/:id", async (req, res) => {
  const e = mongoose.isValidObjectId(req.params.id)
    ? await Epreuve.findOne({ _id: req.params.id, statut: "validee" })
    : null;
  if (!e?.apercu) return res.status(404).end();
  res.sendFile(path.join(dossier, e.apercu));
});
module.exports = router;