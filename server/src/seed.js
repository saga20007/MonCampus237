require("dotenv").config();
const mongoose = require("mongoose");
const Ecole = require("./models/Ecole");
const Filiere = require("./models/Filiere");

async function remplir() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const options = { upsert: true, returnDocument: "after", runValidators: true };

    const ecole = await Ecole.findOneAndUpdate(
      { nom: "Institut Test du Wouri" },
      { type: "institut", ville: "Douala" },
      options
    );

    for (const nom of ["Génie Informatique", "Génie Civil", "Gestion"]) {
      await Filiere.findOneAndUpdate(
        { nom, ecole: ecole._id },
        { niveaux: ["Niveau I", "Niveau II", "Niveau III"] },
        options
      );
    }

    console.log("Données de test ajoutées");
  } catch (erreur) {
    console.error("Erreur :", erreur.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

remplir();