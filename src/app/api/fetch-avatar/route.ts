import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";

type ParsedSocial = { service: string; username: string };

function parseSocialUrl(raw: string): ParsedSocial | null {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "");
  const parts = parsed.pathname.split("/").filter(Boolean);
  if (parts.length === 0) return null;

  const user = parts[0].replace(/^@/, "");
  if (!user) return null;

  if (host === "x.com" || host === "twitter.com") return { service: "twitter", username: user };
  if (host === "instagram.com") return { service: "instagram", username: user };
  if (host === "tiktok.com") return { service: "tiktok", username: user };
  if (host === "youtube.com") return { service: "youtube", username: user };
  if (host === "facebook.com") return { service: "facebook", username: user };

  return null;
}

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) return NextResponse.json({ error: "URL requerida" }, { status: 400 });

  const social = parseSocialUrl(url);
  if (!social) {
    return NextResponse.json(
      { error: "Red social no reconocida. Se admiten: X/Twitter, Instagram, TikTok, YouTube, Facebook." },
      { status: 400 }
    );
  }

  const avatarUrl = `https://unavatar.io/${social.service}/${social.username}`;

  let response: Response;
  try {
    response = await fetch(avatarUrl, { redirect: "follow" });
  } catch {
    return NextResponse.json({ error: "No se pudo conectar con el servicio de avatares" }, { status: 502 });
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: `No se encontró imagen para @${social.username} en ${social.service}` },
      { status: 404 }
    );
  }

  const contentType = response.headers.get("content-type") ?? "image/jpeg";
  const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
  const filename = `avatars/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const blob = await put(filename, response.body!, { access: "public", contentType });

  return NextResponse.json({ url: blob.url });
}
