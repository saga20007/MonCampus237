export async function api(chemin, corps, methode) {
  const token = localStorage.getItem("token");
  const estFichier = corps instanceof FormData;
  const entetes = {};
  if (corps && !estFichier) entetes["Content-Type"] = "application/json";
  if (token) entetes.Authorization = `Bearer ${token}`;

  let reponse;
  try {
    reponse = await fetch(`${import.meta.env.VITE_API_URL}${chemin}`, {
      method: methode || (corps ? "POST" : "GET"),
      headers: entetes,
      body: estFichier ? corps : corps ? JSON.stringify(corps) : undefined,
    });
  } catch {
    throw new Error("Serveur injoignable");
  }

  const donnees = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    const erreur = new Error(donnees.message || "Une erreur est survenue");
    erreur.statut = reponse.status;
    throw erreur;
  }
  return donnees;
}
export async function chargerFichier(id, corrige = false) {
  const type = corrige ? "?type=corrige" : "";
  const reponse = await fetch(`${import.meta.env.VITE_API_URL}/epreuves/${id}/fichier${type}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });
  if (!reponse.ok) throw new Error("Impossible d'ouvrir le fichier");
  return reponse.blob();
}
export async function telechargerFichier(epreuve, corrige = false) {
  const url = URL.createObjectURL(await chargerFichier(epreuve.id, corrige));
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = `${corrige ? "corrige" : "epreuve"}-${epreuve.matiere}-${epreuve.annee}.pdf`;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}