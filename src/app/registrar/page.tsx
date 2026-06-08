"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import InfluencerForm from "@/components/InfluencerForm";

export default function RegistrarPage() {
  const router = useRouter();
  const [exito, setExito] = useState(false);

  const handleSuccess = () => {
    setExito(true);
    setTimeout(() => router.push("/"), 2500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/" className="text-gray-400 hover:text-gray-700 transition-colors text-lg">←</Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Registrar influencer</h1>
            <p className="text-xs text-gray-500">Sin necesidad de cuenta</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10">
        {exito ? (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-10 text-center">
            <p className="text-5xl mb-4">✅</p>
            <h2 className="text-xl font-bold text-green-800">¡Registrado con éxito!</h2>
            <p className="text-green-600 text-sm mt-2">Redirigiendo al registro...</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
            <p className="text-sm text-gray-500 mb-6">
              Ingresa los datos del influencer y el candidato que apoya. Cualquier persona puede registrar entradas.
            </p>
            <InfluencerForm onSuccess={handleSuccess} />
          </div>
        )}
      </main>
    </div>
  );
}
