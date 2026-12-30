import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export async function creerApercu(fichier) {
  const tache = pdfjs.getDocument({ data: await fichier.arrayBuffer() });
  const page = await (await tache.promise).getPage(1);
  const base = page.getViewport({ scale: 1 }).width;
  const viewport = page.getViewport({ scale: 320 / base });
  const toile = document.createElement("canvas");
  toile.width = viewport.width;
  toile.height = viewport.height;
  await page.render({ canvas: toile, viewport }).promise;
  const image = await new Promise((ok) => toile.toBlob(ok, "image/jpeg", 0.7));
  tache.destroy();
  return image;
}