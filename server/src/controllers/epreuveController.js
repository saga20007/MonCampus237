const fs = require('fs/promises');
const path = require('path');
const mongoose = require('mongoose');
const Epreuve = require('../models/Epreuve');
const Filiere = require('../models/Filiere');
const Question = require('../models/Question');
const User = require('../models/User');
const { dossier } = require('../middlewares/upload');

const effacer = (nom) => (nom ? fs.rm(path.join(dossier, nom), { force: true }) : Promise.resolve());

async function estUnPDF(chemin) {
  const fichier = await fs.open(chemin);
  const debut = Buffer.alloc(4);
  await fichier.read(debut, 0, 4, 0);
  await fichier.close();
  return debut.toString() === '%PDF';
}

// Ne renvoie pas les noms des fichiers stockés
const publique = (e) => ({
  id: e._id,
  ecole: e.ecole,
  filiere: e.filiere,
  niveau: e.niveau,
  matiere: e.matiere,
  annee: e.annee,
  type: e.type,
  semestre: e.semestre,
  apercu: Boolean(e.apercu),
  taille: e.fichier.taille,
  tailleCorrige: e.corrige?.taille || null,
  ajouteeLe: e.createdAt,
});

exports.ajouter = async (req, res) => {
  const pdf = req.files?.epreuve?.[0];
  const corrige = req.files?.corrige?.[0];
  const apercu = req.files?.apercu?.[0];
  const recus = [pdf, corrige, apercu].filter(Boolean);
  let garder = false;

  try {
    const { ecole, filiere, niveau, matiere, annee, type, semestre } = req.body || {};
    const champs = [ecole, filiere, niveau, matiere, annee, type, semestre];

    if (!pdf || champs.some((c) => typeof c !== 'string' || !c.trim())) {
      return res.status(400).json({ message: 'Tous les champs et le PDF sont obligatoires' });
    }

    if (!mongoose.isValidObjectId(ecole) || !mongoose.isValidObjectId(filiere)) {
      return res.status(400).json({ message: 'École ou filière invalide' });
    }

    const choix = await Filiere.findOne({ _id: filiere, ecole });
    if (!choix || !choix.niveaux.includes(niveau)) {
      return res.status(400).json({ message: 'Filière ou niveau incorrect' });
    }

    if (req.compte.role === 'responsable' && String(req.compte.filiere) !== filiere) {
      return res.status(403).json({ message: "Ce n'est pas ta filière" });
    }

    const an = Number(annee);
    if (!Number.isInteger(an) || an < 2000 || an > new Date().getFullYear() + 1) {
      return res.status(400).json({ message: 'Année invalide' });
    }

    if (!['controle', 'examen', 'rattrapage', 'td'].includes(type) || !['1', '2'].includes(semestre)) {
      return res.status(400).json({ message: 'Type ou semestre invalide' });
    }

    for (const f of [pdf, corrige].filter(Boolean)) {
      if (!(await estUnPDF(f.path))) {
        return res.status(400).json({ message: "Un des fichiers n'est pas un vrai PDF" });
      }
    }

    const epreuve = await Epreuve.create({
      apercu: apercu?.filename,
      ecole,
      filiere,
      niveau,
      matiere: matiere.trim(),
      annee: an,
      type,
      semestre: Number(semestre),
      fichier: { nom: pdf.filename, taille: pdf.size },
      corrige: corrige ? { nom: corrige.filename, taille: corrige.size } : undefined,
      statut: 'validee',
      ajoutePar: req.compte._id,
    });

    garder = true;
    res.status(201).json({ epreuve: publique(epreuve) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur lors de l'ajout" });
  } finally {
    if (!garder) await Promise.all(recus.map((f) => effacer(f.filename)));
  }
};

exports.lister = async (req, res) => {
  try {
    const { ecole, filiere, niveau, matiere, annee, type, semestre } = req.query;
    const filtre = { statut: 'validee' };

    if (typeof type === 'string' && type) filtre.type = type;
    if (Number(semestre)) filtre.semestre = Number(semestre);
    if (mongoose.isValidObjectId(ecole)) filtre.ecole = ecole;
    if (mongoose.isValidObjectId(filiere)) filtre.filiere = filiere;
    if (typeof niveau === 'string' && niveau) filtre.niveau = niveau;
    if (typeof matiere === 'string' && matiere) {
      const texte = matiere.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filtre.matiere = new RegExp(texte, 'i');
    }
    if (Number(annee)) filtre.annee = Number(annee);

    const liste = await Epreuve.find(filtre)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('ecole', 'nom')
      .populate('filiere', 'nom');

    res.json(liste.map(publique));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la récupération des épreuves' });
  }
};

exports.telecharger = async (req, res) => {
  try {
    const { id } = req.params;
    const corrige = req.query.type === 'corrige';
    const e = mongoose.isValidObjectId(id)
      ? await Epreuve.findOne({ _id: id, statut: 'validee' })
      : null;

    const fichier = corrige ? e?.corrige : e?.fichier;
    if (!fichier?.nom) return res.status(404).json({ message: 'Fichier introuvable' });

    const matiere = e.matiere.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    const nom = `${corrige ? 'corrige' : 'epreuve'}-${matiere}-${e.annee}.pdf`;

    res.download(path.join(dossier, fichier.nom), nom);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors du téléchargement' });
  }
};

exports.supprimer = async (req, res) => {
  try {
    const { id } = req.params;
    const e = mongoose.isValidObjectId(id) ? await Epreuve.findById(id) : null;
    if (!e) return res.status(404).json({ message: 'Épreuve introuvable' });

    if (req.compte.role === 'responsable' && String(req.compte.filiere) !== String(e.filiere)) {
      return res.status(403).json({ message: "Ce n'est pas ta filière" });
    }

    await e.deleteOne();
    await Question.deleteMany({ epreuve: e._id });

    await Promise.all([
      effacer(e.fichier.nom),
      effacer(e.corrige?.nom),
      effacer(e.apercu),
    ]);

    res.json({ message: 'Épreuve supprimée' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la suppression' });
  }
};

exports.details = async (req, res) => {
  try {
    const { id } = req.params;
    const e = mongoose.isValidObjectId(id)
      ? await Epreuve.findOne({ _id: id, statut: 'validee' })
          .populate('ecole', 'nom')
          .populate('filiere', 'nom')
      : null;

    if (!e) return res.status(404).json({ message: 'Épreuve introuvable' });

    await User.updateOne({ _id: req.user.id }, { $pull: { recentes: e._id } });
    await User.updateOne(
      { _id: req.user.id },
      { $push: { recentes: { $each: [e._id], $position: 0, $slice: 10 } } }
    );

    res.json(publique(e));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors du chargement des détails' });
  }
};

exports.publique = publique;
