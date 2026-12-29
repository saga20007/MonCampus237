export const TYPES = {
  controle: "Contrôle continu",
  examen: "Examen",
  rattrapage: "Rattrapage",
  td: "Fiche de TD",
};

export const precision = (e) =>
  [TYPES[e.type], e.semestre && `Semestre ${e.semestre}`].filter(Boolean).join(" · ");