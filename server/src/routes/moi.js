const router = require("express").Router();
const c = require("../controllers/moiController");
const auth = require("../middlewares/auth");

router.get("/tableau-de-bord", auth, c.tableauDeBord);
router.get("/favoris", auth, c.listerFavoris);
router.post("/favoris/:id", auth, c.basculerFavori);

module.exports = router;