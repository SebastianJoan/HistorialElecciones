"use client";

import Image from "next/image";
import { getCandidato } from "@/lib/config";

interface Influencer {
  id: string;
  nombre: string;
  descripcion: string | null;
  imagen: string | null;
  candidato: string;
  twitter: string | null;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
  facebook: string | null;
  otraRed: string | null;
  createdAt: string;
}

interface Props {
  influencer: Influencer;
}

const redes = [
  { key: "twitter", label: "X / Twitter", icon: "𝕏" },
  { key: "instagram", label: "Instagram", icon: "📸" },
  { key: "tiktok", label: "TikTok", icon: "🎵" },
  { key: "youtube", label: "YouTube", icon: "▶" },
  { key: "facebook", label: "Facebook", icon: "f" },
  { key: "otraRed", label: "Otra red", icon: "🔗" },
] as const;

export default function InfluencerCard({ influencer }: Props) {
  const candidato = getCandidato(influencer.candidato);
  const redesActivas = redes.filter((r) => influencer[r.key as keyof Influencer]);

  return (
    <div className={`bg-white rounded-2xl shadow-md overflow-hidden border-t-4 ${candidato?.borderClass ?? "border-gray-400"} flex flex-col`}>
      <div className="relative h-52 bg-gray-100">
        {influencer.imagen ? (
          <Image
            src={influencer.imagen}
            alt={influencer.nombre}
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex items-center justify-center h-full text-6xl text-gray-300">👤</div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-lg font-bold text-gray-900 truncate">{influencer.nombre}</h3>

        {influencer.descripcion && (
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{influencer.descripcion}</p>
        )}

        <span className={`mt-3 inline-flex items-center gap-1 self-start px-3 py-1 rounded-full text-xs font-semibold border ${candidato?.badgeClass ?? "bg-gray-100 text-gray-700 border-gray-300"}`}>
          Apoya a {candidato?.nombre ?? influencer.candidato}
        </span>

        {redesActivas.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {redesActivas.map((r) => {
              const url = influencer[r.key as keyof Influencer] as string;
              return (
                <a
                  key={r.key}
                  href={url.startsWith("http") ? url : `https://${url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs text-gray-700 transition-colors"
                  title={r.label}
                >
                  <span>{r.icon}</span>
                  <span>{r.label}</span>
                </a>
              );
            })}
          </div>
        )}

        <p className="mt-auto pt-3 text-xs text-gray-400">
          Registrado el {new Date(influencer.createdAt).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" })}
        </p>
      </div>
    </div>
  );
}
