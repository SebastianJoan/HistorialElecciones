export const CANDIDATOS = [
  {
    id: "candidato_a",
    nombre: "Iván Cepeda Castro",
    // Reemplaza con la URL real de la foto del candidato
    imagen: "https://pbs.twimg.com/profile_images/2063220693093826560/WwI1bzK0.jpg",
    bgImage: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&q=80",
    bgAlt: "Bosque naturaleza",
    color: "blue",
    colorClass: "bg-blue-600",
    borderClass: "border-blue-500",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    gradientClass: "from-blue-700 to-blue-900",
    overlayClass: "from-blue-900/80 via-blue-900/50 to-blue-900/30",
    ringClass: "ring-blue-400",
  },
  {
    id: "candidato_b",
    nombre: "Abelardo de la Espriella",
    // Reemplaza con la URL real de la foto del candidato
    imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSPO_cfu0DbB0L4nCbC0fsTPUKUt73rCz1fNA&s",
    bgImage: "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=1200&q=80",
    bgAlt: "Tigre",
    color: "red",
    colorClass: "bg-red-600",
    borderClass: "border-red-500",
    badgeClass: "bg-red-100 text-red-800 border-red-300",
    gradientClass: "from-red-700 to-red-900",
    overlayClass: "from-red-900/80 via-red-900/50 to-red-900/30",
    ringClass: "ring-red-400",
  },
] as const;

export type CandidatoId = (typeof CANDIDATOS)[number]["id"];

export function getCandidato(id: string) {
  return CANDIDATOS.find((c) => c.id === id);
}
