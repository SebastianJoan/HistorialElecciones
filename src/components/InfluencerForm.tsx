"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { CANDIDATOS } from "@/lib/config";

interface Props {
  onSuccess: () => void;
}

export default function InfluencerForm({ onSuccess }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [fetchingImage, setFetchingImage] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    candidato: "",
    twitter: "",
    instagram: "",
    tiktok: "",
    youtube: "",
    facebook: "",
    otraRed: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFetchAvatar = async (url: string, fieldName: string) => {
    if (!url.trim()) return;
    setFetchError(null);
    setFetchingImage(fieldName);
    try {
      const res = await fetch(`/api/fetch-avatar?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error obteniendo imagen");
      setUploadedUrl(data.url);
      setPreview(data.url);
    } catch (err: unknown) {
      setFetchError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setFetchingImage(null);
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));

    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.url) setUploadedUrl(data.url);
    else setError(data.error ?? "Error subiendo imagen");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.nombre.trim()) return setError("El nombre es obligatorio");
    if (!form.candidato) return setError("Debes seleccionar un candidato");

    setLoading(true);
    try {
      const res = await fetch("/api/influencers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, imagen: uploadedUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al guardar");
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  };

  const labelClass = "block text-sm font-medium text-gray-900 mb-1";
  const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Foto */}
      <div className="flex flex-col items-center gap-3">
        <div
          className="relative w-32 h-32 rounded-full border-4 border-dashed border-gray-300 overflow-hidden cursor-pointer hover:border-gray-400 transition-colors bg-gray-100"
          onClick={() => fileRef.current?.click()}
        >
          {preview ? (
            <Image src={preview} alt="preview" fill className="object-cover" unoptimized />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 text-sm">
              <span className="text-3xl">📷</span>
              <span>Foto</span>
            </div>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        <p className="text-xs text-gray-500">JPG, PNG, WEBP · máx. 5 MB</p>
      </div>

      {/* Nombre */}
      <div>
        <label className={labelClass}>
          Nombre completo <span className="text-red-500">*</span>
        </label>
        <input
          name="nombre"
          value={form.nombre}
          onChange={handleChange}
          placeholder="Ej. Juan Pérez"
          className={inputClass}
        />
      </div>

      {/* Descripción */}
      <div>
        <label className={labelClass}>Descripción breve</label>
        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
          rows={2}
          placeholder="Youtuber, periodista, actor..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>

      {/* Candidato */}
      <div>
        <label className={labelClass}>
          Apoya a <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {CANDIDATOS.map((c) => (
            <label
              key={c.id}
              className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all text-sm font-semibold ${
                form.candidato === c.id
                  ? `${c.colorClass} text-white border-transparent`
                  : "border-gray-200 text-gray-700 bg-white hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="candidato"
                value={c.id}
                checked={form.candidato === c.id}
                onChange={handleChange}
                className="hidden"
              />
              {c.nombre}
            </label>
          ))}
        </div>
      </div>

      {/* Redes sociales */}
      <div>
        <p className={labelClass}>Redes sociales</p>
        <p className="text-xs text-gray-500 mb-2">
          Ingresa el link del perfil y haz clic en 📷 para usar su foto de perfil.
        </p>
        <div className="space-y-2">
          {[
            { name: "twitter", icon: "𝕏", placeholder: "https://x.com/usuario", canFetch: true },
            { name: "instagram", icon: "📸", placeholder: "https://instagram.com/usuario", canFetch: true },
            { name: "tiktok", icon: "🎵", placeholder: "https://tiktok.com/@usuario", canFetch: true },
            { name: "youtube", icon: "▶", placeholder: "https://youtube.com/@canal", canFetch: true },
            { name: "facebook", icon: "f", placeholder: "https://facebook.com/pagina", canFetch: true },
            { name: "otraRed", icon: "🔗", placeholder: "Otro enlace", canFetch: false },
          ].map((r) => {
            const value = form[r.name as keyof typeof form];
            const isFetching = fetchingImage === r.name;
            return (
              <div key={r.name} className="flex items-center gap-2">
                <span className="w-7 text-center text-base text-gray-600">{r.icon}</span>
                <input
                  name={r.name}
                  value={value}
                  onChange={handleChange}
                  placeholder={r.placeholder}
                  type="url"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {r.canFetch && (
                  <button
                    type="button"
                    title="Obtener foto de perfil"
                    disabled={!value.trim() || isFetching || !!fetchingImage}
                    onClick={() => handleFetchAvatar(value, r.name)}
                    className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-base"
                  >
                    {isFetching ? (
                      <span className="inline-block w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      "📷"
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {fetchError && (
          <p className="mt-2 text-xs text-orange-700 bg-orange-50 border border-orange-200 px-3 py-2 rounded-lg">{fetchError}</p>
        )}
      </div>

      {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
      >
        {loading ? "Guardando..." : "Registrar influencer"}
      </button>
    </form>
  );
}
