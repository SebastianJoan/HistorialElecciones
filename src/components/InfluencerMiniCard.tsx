"use client";

import { useState } from "react";
import { getAvatarFromSocialUrls, getInitialsAvatar } from "@/lib/avatar";

const REDES_CONFIG = [
  { key: "twitter",   icon: "𝕏",  label: "X / Twitter",  placeholder: "https://x.com/usuario" },
  { key: "instagram", icon: "📸", label: "Instagram",     placeholder: "https://instagram.com/usuario" },
  { key: "tiktok",    icon: "🎵", label: "TikTok",        placeholder: "https://tiktok.com/@usuario" },
  { key: "youtube",   icon: "▶",  label: "YouTube",       placeholder: "https://youtube.com/@canal" },
  { key: "facebook",  icon: "f",  label: "Facebook",      placeholder: "https://facebook.com/pagina" },
  { key: "otraRed",   icon: "🔗", label: "Otro enlace",   placeholder: "https://..." },
] as const;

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

const REDES = REDES_CONFIG;

interface Props {
  influencer: Influencer;
  accentColor: string;
}

type RedesKey = "twitter" | "instagram" | "tiktok" | "youtube" | "facebook" | "otraRed";

export default function InfluencerMiniCard({ influencer: initial, accentColor }: Props) {
  const [influencer, setInfluencer] = useState(initial);
  const [editando, setEditando] = useState(false);
  const [campos, setCampos] = useState<Partial<Record<RedesKey, string>>>({});
  const [fetchingKey, setFetchingKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const socialUrls = [influencer.twitter, influencer.instagram, influencer.youtube, influencer.facebook];
  const avatarSrc = influencer.imagen ?? getAvatarFromSocialUrls(socialUrls) ?? getInitialsAvatar(influencer.nombre);
  const [imgSrc, setImgSrc] = useState(avatarSrc);

  const redesActivas = REDES.filter((r) => influencer[r.key as keyof Influencer]);
  const redesFaltantes = REDES_CONFIG.filter((r) => !influencer[r.key as keyof Influencer]);

  const handleFetchAvatar = async (url: string, key: string) => {
    if (!url.trim()) return;
    setFetchingKey(key);
    try {
      const res = await fetch(`/api/fetch-avatar?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      if (res.ok && data.url) {
        setInfluencer((prev) => ({ ...prev, imagen: data.url }));
        setImgSrc(data.url);
      }
    } finally {
      setFetchingKey(null);
    }
  };

  const handleSave = async () => {
    const payload: Record<string, string> = {};
    for (const [k, v] of Object.entries(campos)) {
      if (v?.trim()) payload[k] = v.trim();
    }
    if (Object.keys(payload).length === 0) { setEditando(false); return; }

    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch(`/api/influencers/${influencer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al guardar");
      setInfluencer(data);
      setCampos({});
      setEditando(false);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl overflow-hidden hover:bg-white/15 transition-all">
      {/* Fila principal */}
      <div className="flex items-start gap-3 p-4">
        {/* Avatar */}
        <div className={`shrink-0 w-14 h-14 rounded-full overflow-hidden ring-2 ${accentColor} ring-offset-1 ring-offset-transparent`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc}
            alt={influencer.nombre}
            className="w-full h-full object-cover"
            onError={() => setImgSrc(getInitialsAvatar(influencer.nombre))}
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm leading-tight truncate">{influencer.nombre}</p>
          {influencer.descripcion && (
            <p className="text-white/70 text-xs mt-0.5 line-clamp-1">{influencer.descripcion}</p>
          )}

          {redesActivas.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {redesActivas.map((r) => {
                const url = influencer[r.key as keyof Influencer] as string;
                return (
                  <a
                    key={r.key}
                    href={url.startsWith("http") ? url : `https://${url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white/20 hover:bg-white/40 text-white text-xs transition-colors"
                    title={r.label}
                  >
                    <span>{r.icon}</span>
                    <span className="hidden sm:inline">{r.label}</span>
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className="text-white/40 text-xs">
            {new Date(influencer.createdAt).toLocaleDateString("es-CO", { day: "2-digit", month: "short" })}
          </span>
          {redesFaltantes.length > 0 && (
            <button
              onClick={() => { setEditando((v) => !v); setSaveError(null); }}
              title="Agregar redes faltantes"
              className="text-xs px-2 py-1 rounded-lg bg-white/20 hover:bg-white/40 text-white transition-colors"
            >
              {editando ? "✕" : "+ Red"}
            </button>
          )}
        </div>
      </div>

      {/* Panel de redes faltantes */}
      {editando && (
        <div className="px-4 pb-4 border-t border-white/10 pt-3 space-y-2">
          {redesFaltantes.map((r) => {
            const val = campos[r.key] ?? "";
            const isFetching = fetchingKey === r.key;
            return (
              <div key={r.key} className="flex items-center gap-2">
                <span className="w-6 text-center text-sm">{r.icon}</span>
                <input
                  type="url"
                  value={val}
                  onChange={(e) => setCampos((p) => ({ ...p, [r.key]: e.target.value }))}
                  placeholder={r.placeholder}
                  className="flex-1 bg-white/10 border border-white/20 rounded-lg px-2 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-white/50"
                />
                <button
                  type="button"
                  title="Obtener foto de perfil"
                  disabled={!val.trim() || !!fetchingKey}
                  onClick={() => handleFetchAvatar(val, r.key)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/30 text-white disabled:opacity-30 transition-colors text-xs"
                >
                  {isFetching
                    ? <span className="inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : "📷"}
                </button>
              </div>
            );
          })}

          {saveError && <p className="text-xs text-red-300">{saveError}</p>}

          <div className="flex gap-2 pt-1">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 bg-white/90 hover:bg-white text-gray-900 text-xs font-semibold py-1.5 rounded-lg transition-colors disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>
            <button
              onClick={() => { setEditando(false); setCampos({}); setSaveError(null); }}
              className="px-3 text-xs text-white/60 hover:text-white transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
