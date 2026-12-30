const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const dossier = path.join(__dirname, "../../uploads");
fs.mkdirSync(dossier, { recursive: true });

const recevoir = multer({
  storage: multer.diskStorage({
    destination: dossier,
      // filename
    filename: (req, file, cb) =>
    cb(null, `${crypto.randomUUID()}${file.fieldname === "apercu" ? ".jpg" : ".pdf"}`),
  }),
    limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (req, file, cb) => {
    const attendu = file.fieldname === "apercu" ? "image/jpeg" : "application/pdf";
    if (file.mimetype === attendu) return cb(null, true);
    const erreur = new Error("Seuls les fichiers PDF sont acceptés");
    erreur.status = 400;
    cb(erreur);
  },
}).fields([
  { name: "apercu", maxCount: 1 },
  { name: "epreuve", maxCount: 1 },
  { name: "corrige", maxCount: 1 },
]);

function televerser(req, res, next) {
  recevoir(req, res, (erreur) => {
    if (!erreur) return next();
    let message = "Envoi du fichier refusé";
    if (erreur.code === "LIMIT_FILE_SIZE") message = "Fichier trop lourd (5 Mo maximum)";
    else if (erreur.status === 400) message = erreur.message;
    res.status(400).json({ message });
  });
}

module.exports = { dossier, televerser };