/** Photo de salle : salle vide le jour, salle pleine la nuit. Elle occupe tout le cadre. */
export default function Facade() {
  return (
    <div className="house facade hero-art">
      <img className="d" src="/img/photo-salle.webp" alt="La salle du Majestic, vide avant la séance" />
      <img className="n" src="/img/photo-salle-pleine.webp" alt="La salle du Majestic, pleine pendant la séance" />
    </div>
  );
}
