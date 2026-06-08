const SOCIAL_MAP: { match: string; provider: string }[] = [
  { match: "twitter.com", provider: "twitter" },
  { match: "x.com", provider: "twitter" },
  { match: "instagram.com", provider: "instagram" },
  { match: "youtube.com", provider: "youtube" },
  { match: "facebook.com", provider: "facebook" },
  { match: "github.com", provider: "github" },
];

function extractUsername(url: string): string | null {
  try {
    const { pathname } = new URL(url);
    const parts = pathname.split("/").filter(Boolean);
    const raw = parts[0];
    return raw ? raw.replace(/^@/, "") : null;
  } catch {
    return null;
  }
}

export function getAvatarFromSocialUrls(urls: (string | null)[]): string | null {
  for (const url of urls) {
    if (!url) continue;
    for (const { match, provider } of SOCIAL_MAP) {
      if (url.includes(match)) {
        const username = extractUsername(url);
        if (username) return `https://unavatar.io/${provider}/${username}`;
      }
    }
  }
  return null;
}

export function getInitialsAvatar(nombre: string): string {
  const initials = nombre
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&size=128&background=6366f1&color=fff&bold=true`;
}
