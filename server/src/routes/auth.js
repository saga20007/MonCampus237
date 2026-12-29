const router = require("express").Router();
const controleur = require("../controllers/authController");
const auth = require("../middlewares/auth");

router.post("/register", controleur.inscription);
router.post("/login", controleur.connexion);
router.get("/me", auth, controleur.moi);

module.exports = router;