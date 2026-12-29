import { useEffect, useRef, useState } from "react";
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { chargerFichier } from "../api";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export default function Apercu({ id, corrige }) {
  const zone = useRef(null);
  const [message, setMessage] = useState("Chargement de l'aperçu...");

  useEffect(() => {
    let actif = true;
    let tache;
    zone.current.replaceChildren();
    setMessage("Chargement de l'aperçu...");

    async function dessiner() {
      const data = await (await chargerFichier(id, corrige)).arrayBuffer();
      if (!actif) return;
      tache = pdfjs.getDocument({ data });
      const doc = await tache.promise;

      for (let n = 1; n <= Math.min(doc.numPages, 10) && actif; n++) {
        const page = await doc.getPage(n);
        const base = page.getViewport({ scale: 1 }).width;
        const viewport = page.getViewport({ scale: 1000 / base });
        const toile = document.createElement("canvas");
        toile.width = viewport.width;
        toile.height = viewport.height;
        await page.render({ canvas: toile, viewport }).promise;
        if (actif) zone.current.appendChild(toile);
      }
      if (actif) {
        setMessage(doc.numPages > 10 ? "Télécharge le fichier pour voir la suite." : "");
      }
    }

    dessiner().catch(() => actif && setMessage("Aperçu impossible"));
    return () => {
      actif = false;
      tache?.destroy();
    };
  }, [id, corrige]);

  return (
    <div className="apercu">
      <div ref={zone} />
      {message && <p>{message}</p>}
    </div>
  );
}