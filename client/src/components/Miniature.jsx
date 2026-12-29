import { useEffect, useRef, useState } from "react";
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { FileText } from "lucide-react";
import { chargerFichier } from "../api";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export default function Miniature({ id, onClick, taille = 180, className = "" }) {
  const cadre = useRef(null);
  const toile = useRef(null);
  const [etat, setEtat] = useState("attente");

  useEffect(() => {
    let actif = true;
    let tache;

    async function dessiner() {
      const blob = await chargerFichier(id);
      const data = await blob.arrayBuffer();
      if (!actif) return;
      tache = pdfjs.getDocument({ data });
      const page = await (await tache.promise).getPage(1);
      const base = page.getViewport({ scale: 1 }).width;
      const viewport = page.getViewport({ scale: taille / base });
      if (!actif) return;
      toile.current.width = viewport.width;
      toile.current.height = viewport.height;
      await page.render({ canvas: toile.current, viewport }).promise;
      if (actif) setEtat("prete");
    }

    // Le PDF n'est chargé que lorsque la miniature devient visible
    const observateur = new IntersectionObserver(([entree]) => {
      if (!entree.isIntersecting) return;
      observateur.disconnect();
      dessiner().catch(() => actif && setEtat("erreur"));
    });
    observateur.observe(cadre.current);

    return () => {
      actif = false;
      observateur.disconnect();
      tache?.destroy();
    };
  }, [id, taille]);

  return (
    <button type="button" ref={cadre} className={`miniature ${className}`} onClick={onClick}
      aria-label="Ouvrir l'épreuve">
      <canvas ref={toile} hidden={etat !== "prete"} />
      {etat !== "prete" && <FileText size={28} />}
    </button>
  );
}