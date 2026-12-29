const router = require("express").Router();
const Epreuve = require("../models/Epreuve");

router.get("/dernieres", async (req, res) => {
  const liste = await Epreuve.find({ statut: "validee" })
    .sort({ createdAt: -1 })
    .limit(4)
    .select("matiere niveau annee createdAt");
  res.json(liste);
});

module.exports = router;