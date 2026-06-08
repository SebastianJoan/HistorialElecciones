import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const candidato = searchParams.get("candidato");

  const influencers = await prisma.influencer.findMany({
    where: candidato ? { candidato } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(influencers);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const { nombre, descripcion, imagen, candidato, twitter, instagram, tiktok, youtube, facebook, otraRed } = body;

  if (!nombre || !candidato) {
    return NextResponse.json({ error: "Nombre y candidato son requeridos" }, { status: 400 });
  }

  const influencer = await prisma.influencer.create({
    data: { nombre, descripcion, imagen, candidato, twitter, instagram, tiktok, youtube, facebook, otraRed },
  });

  return NextResponse.json(influencer, { status: 201 });
}
