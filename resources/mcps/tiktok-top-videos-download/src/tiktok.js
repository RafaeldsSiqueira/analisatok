// Resolve a URL do arquivo de vídeo (.mp4) a partir do id/shortcode do TikTok
// e faz o download, usando o player de embed público — sem login, cookies ou tokens.
//
// Estratégia (não exige autenticação e evita login wall):
//   GET https://www.tiktok.com/embed/v2/<id>
//   Procura por "playAddr" ou "downloadAddr" no HTML ou na tag RENDER_DATA.
//   Decodifica a URL e faz o download do binário.

import { promises as fs } from "node:fs";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import path from "node:path";

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept: "*/*",
  "Accept-Language": "en-US,en;q=0.9",
  Referer: "https://www.tiktok.com/",
};

// Resolve a video_url pública a partir do id/shortcode.
export async function resolveVideoUrl(id, username = "") {
  const url = `https://www.tiktok.com/embed/v2/${id}`;
  
  const res = await fetch(url, {
    headers: {
      ...BROWSER_HEADERS,
      Referer: username ? `https://www.tiktok.com/@${username}` : "https://www.tiktok.com/",
    },
  });
  
  if (!res.ok) {
    throw new Error(`Erro ao acessar o player de embed do TikTok: HTTP ${res.status} ${res.statusText}`);
  }

  const html = await res.text();
  
  // Procura por "playAddr" ou "downloadAddr" no código fonte
  const match = html.match(/"playAddr"\s*:\s*"([^"]+)"/) || html.match(/"downloadAddr"\s*:\s*"([^"]+)"/);
  if (!match) {
    throw new Error("Não foi possível resolver a URL direta do vídeo (playAddr ausente no embed).");
  }

  // Decodifica unicode escapes (ex: \u002F -> /)
  let videoUrl = match[1].replace(/\\u002F/g, "/");
  videoUrl = videoUrl.replace(/\\u0026/g, "&");
  
  return videoUrl;
}

// Baixa o arquivo de vídeo da URL informada para destPath.
export async function downloadVideo(videoUrl, destPath) {
  const res = await fetch(videoUrl, {
    headers: {
      "User-Agent": BROWSER_HEADERS["User-Agent"],
      Accept: "*/*",
      Referer: "https://www.tiktok.com/",
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} ao baixar o binário do vídeo.`);
  }
  if (!res.body) {
    throw new Error("Resposta sem corpo ao baixar o vídeo.");
  }
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await pipeline(Readable.fromWeb(res.body), createWriteStream(destPath));
}
