const router = require("express").Router();
const c = require("../controllers/epreuveController");
const q = require("../controllers/questionController");
const auth = require("../middlewares/auth");
const role = require("../middlewares/role");
const { televerser } = require("../middlewares/upload");

const gestion = role("admin", "responsable");

router.get("/", auth, c.lister);
router.get("/:id/fichier", auth, c.telecharger);
router.post("/", auth, gestion, televerser, c.ajouter);
router.delete("/:id", auth, gestion, c.supprimer);
router.get("/:id", auth, c.details);
router.get("/:id/questions", auth, q.lister);
router.post("/:id/questions", auth, q.poser);

module.exports = router;