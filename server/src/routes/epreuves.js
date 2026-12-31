const router = require("express").Router();
const c = require("../controllers/epreuveController");
const q = require("../controllers/questionController");
const auth = require("../middlewares/auth");
const role = require("../middlewares/role");
const { televerser } = require("../middlewares/upload");

const gestion = role("admin", "responsable_ecole", "responsable");
const membre = role("admin", "responsable_ecole", "responsable", "etudiant");

router.get("/", auth, c.lister);
router.get("/attente", auth, gestion, c.attente);
router.get("/mes-propositions", auth, c.mesPropositions);
router.get("/:id", auth, c.details);
router.get("/:id/fichier", auth, c.telecharger);
router.get("/:id/questions", auth, q.lister);
router.post("/", auth, membre, televerser, c.ajouter);
router.post("/:id/valider", auth, gestion, c.valider);
router.post("/:id/questions", auth, q.poser);
router.delete("/:id", auth, gestion, c.supprimer);

module.exports = router;