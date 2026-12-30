import { useState } from "react";
import { FileText } from "lucide-react";
import "../miniature.css";

export default function Miniature({ id, onClick, className = "" }) {
  const [erreur, setErreur] = useState(false);

  return (
    <button type="button" className={`miniature ${className}`} onClick={onClick}
      aria-label="Ouvrir l'épreuve">
      {erreur ? <FileText size={28} /> : (
        <img src={`${import.meta.env.VITE_API_URL}/public/apercu/${id}`}
          alt="" loading="lazy" onError={() => setErreur(true)} />
      )}
    </button>
  );
}