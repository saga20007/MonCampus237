import Gabarit from "../components/Gabarit";

export default function TableauDeBord() {
  return <Gabarit>{(user) => <h1>Bonjour {user.nom}</h1>}</Gabarit>;
}