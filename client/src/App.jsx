import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Inscription from "./pages/Inscription";
import Connexion from "./pages/Connexion";
import TableauDeBord from "./pages/TableauDeBord";
import Accueil from "./pages/Accueil";
import Administration from "./pages/Administration";
import Epreuves from "./pages/Epreuves";
import EpreuveDetail from "./pages/EpreuveDetail";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/tableau-de-bord" element={<TableauDeBord />} />
        <Route path="*" element={<Navigate to="/connexion" replace />} />
        <Route path="/administration" element={<Administration />} />
        <Route path="/epreuves" element={<Epreuves />} />
        <Route path="/epreuves/:id" element={<EpreuveDetail />} />
      </Routes>
    </BrowserRouter>
  );
}