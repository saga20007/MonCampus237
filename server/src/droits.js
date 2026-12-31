const GESTION = ["admin", "responsable_ecole", "responsable"];
const id = (x) => String(x?._id || x);

exports.GESTION = GESTION;
exports.estGestionnaire = (compte) => GESTION.includes(compte.role);

// Le compte peut-il gérer une épreuve ?
exports.peutGerer = (compte, epreuve) => {
  if (compte.role === "admin") return true;
  if (compte.role === "responsable_ecole") return id(compte.ecole) === id(epreuve.ecole);
  if (compte.role === "responsable") return id(compte.filiere) === id(epreuve.filiere);
  return false;
};

// Épreuves que le compte peut gérer
exports.filtreGestion = (compte) => {
  if (compte.role === "admin") return {};
  if (compte.role === "responsable_ecole") return { ecole: compte.ecole };
  if (compte.role === "responsable") return { filiere: compte.filiere };
  return { _id: null };
};

// Épreuves dont on suit les questions
exports.perimetre = (compte) => {
  if (compte.role === "admin") return {};
  if (compte.role === "responsable_ecole") return { ecole: compte.ecole };
  return { filiere: compte.filiere };
};