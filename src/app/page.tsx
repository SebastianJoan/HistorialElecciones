"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CANDIDATOS } from "@/lib/config";
import InfluencerMiniCard from "@/components/InfluencerMiniCard";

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

export default function HomePage() {
  const [todos, setTodos] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/influencers")
      .then((r) => r.json())
      .then((data) => setTodos(data))
      .finally(() => setLoading(false));
  }, []);

  const porCandidato = (id: string) => todos.filter((i) => i.candidato === id);

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Top bar */}
      <header className="shrink-0 bg-black/60 backdrop-blur-md border-b border-white/10 z-20">
        <div className="max-w-full mx-auto px-6 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">
              Registro de Influencers
            </h1>
            <p className="text-white/50 text-xs">¿Quién apoya a quién?</p>
          </div>
          <Link
            href="/registrar"
            className="bg-white text-gray-900 hover:bg-gray-100 text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow"
          >
            + Registrar influencer
          </Link>
        </div>
      </header>

      {/* Two columns */}
      <div className="flex flex-1 overflow-hidden">
        {CANDIDATOS.map((candidato) => {
          const lista = porCandidato(candidato.id);
          return (
            <div
              key={candidato.id}
              className="relative flex-1 flex flex-col overflow-hidden"
            >
              {/* Background image */}
              <div className="absolute inset-0 z-0">
                <Image
                  src={candidato.bgImage}
                  alt={candidato.bgAlt}
                  fill
                  className="object-cover"
                  priority
                  unoptimized
                />
                {/* Gradient overlay */}
                <div
                  className={`absolute inset-0 bg-gradient-to-b ${candidato.overlayClass}`}
                />
              </div>

              {/* Column content */}
              <div className="relative z-10 flex flex-col h-full">
                {/* Candidate header */}
                <div className="shrink-0 flex flex-col items-center pt-8 pb-5 px-4 border-b border-white/20">
                  {/* Circular avatar */}
                  <div
                    className={`w-24 h-24 rounded-full overflow-hidden ring-4 ${candidato.ringClass} ring-offset-2 ring-offset-transparent shadow-2xl mb-4`}
                  >
                    <Image
                      src={candidato.imagen}
                      alt={candidato.nombre}
                      width={96}
                      height={96}
                      className="object-cover w-full h-full"
                      unoptimized
                    />
                  </div>

                  <h2 className="text-white text-xl font-bold drop-shadow">
                    {candidato.nombre}
                  </h2>

                  <div className="flex items-center gap-2 mt-2">
                    <span className={`w-2 h-2 rounded-full ${candidato.colorClass}`} />
                    <span className="text-white/80 text-sm">
                      {lista.length}{" "}
                      {lista.length === 1 ? "influencer" : "influencers"}
                    </span>
                  </div>
                </div>

                {/* Influencer list */}
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scrollbar-thin scrollbar-thumb-white/20">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-20 rounded-2xl bg-white/10 animate-pulse"
                      />
                    ))
                  ) : lista.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-white/50">
                      <span className="text-4xl mb-3">🤷</span>
                      <p className="text-sm">Ningún influencer aún</p>
                      <Link
                        href="/registrar"
                        className="mt-3 text-xs underline underline-offset-2 hover:text-white transition-colors"
                      >
                        Registrar uno
                      </Link>
                    </div>
                  ) : (
                    lista.map((inf) => (
                      <InfluencerMiniCard
                        key={inf.id}
                        influencer={inf}
                        accentColor={candidato.ringClass}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
