import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function Champ({ icone: Icone, children }) {
  return (
    <div className="champ">
      <Icone size={20} />
      {children}
    </div>
  );
}

export function ChampMotDePasse({ icone: Icone, texte, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="champ">
      <Icone size={20} />
      <input {...props} type={visible ? "text" : "password"}
        placeholder={texte} aria-label={texte} required />
      <button type="button" className="oeil" onClick={() => setVisible(!visible)}
        aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
        {visible ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
}