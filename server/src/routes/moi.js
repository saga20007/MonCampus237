const router = require("express").Router();
const c = require("../controllers/moiController");
const auth = require("../middlewares/auth");

router.get("/tableau-de-bord", auth, c.tableauDeBord);
router.get("/favoris", auth, c.listerFavoris);
router.post("/favoris/:id", auth, c.basculerFavori);

router.patch("/profil", auth, c.modifierProfil);
router.post("/mot-de-passe", auth, c.changerMotDePasse);
router.get("/questions", auth, c.listerQuestions);

module.exports = router;