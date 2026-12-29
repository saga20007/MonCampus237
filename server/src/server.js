require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "API MonCampus237 en marche" });
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/ecoles", require("./routes/ecoles"));
app.use("/api/epreuves", require("./routes/epreuves"));
app.use("/api/questions", require("./routes/questions"));
app.use("/api/moi", require("./routes/moi"));
app.use("/api/public", require("./routes/public"));

// Gestion centralisée des erreurs
app.use((erreur, req, res, next) => {
  console.error(erreur);
  const statut = erreur.status || 500;
  res.status(statut).json({
    message: statut === 500 ? "Erreur du serveur" : "Requête invalide",
  });
});

async function demarrer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connecté");
    app.listen(PORT, () => console.log(`Serveur sur http://localhost:${PORT}`));
  } catch (erreur) {
    console.error("Démarrage impossible :", erreur.message);
    process.exit(1);
  }
}

demarrer();