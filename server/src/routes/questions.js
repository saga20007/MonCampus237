const router = require("express").Router();
const c = require("../controllers/questionController");
const auth = require("../middlewares/auth");
const role = require("../middlewares/role");

const gestion = role("admin", "responsable_ecole", "responsable");

router.post("/:id/reponses", auth, c.repondre);
router.post("/:id/signaler", auth, c.signaler);
router.delete("/:id", auth, gestion, c.supprimer);
router.delete("/:id/reponses/:reponseId", auth, gestion, c.supprimer);

module.exports = router;