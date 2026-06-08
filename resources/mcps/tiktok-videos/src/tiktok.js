// Cliente para a API pública (web) do TikTok, sem autenticação.
//
// Estratégia (sem login/cookies de sessão/tokens de usuário):
//  1. GET https://www.tiktok.com/@<username>
//  2. Localiza a tag de script contendo "__UNIVERSAL_DATA_FOR_VAR__" ou "SIGI_STATE" no HTML.
//  3. Parseia o JSON correspondente para extrair os metadados do perfil e dos posts.
//
// Erros de página são ignorados: a função retorna tudo que conseguiu coletar.

const DEFAULT_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Cache-Control": "no-cache",
  Pragma: "no-cache",
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Normaliza um "item" da timeline do TikTok para o formato padrão do CSV.
function itemToVideo(item, username) {
  const id = item.id || item.video?.id || "";
  const timestamp = Number(item.createTime) || 0;
  const caption = item.desc || "";

  const views = item.stats?.playCount ?? item.stats?.viewCount ?? null;
  const likes = item.stats?.diggCount ?? item.stats?.likeCount ?? null;
  const comments = item.stats?.commentCount ?? null;

  const duration = item.video?.duration ?? null;
  const thumbnail = item.video?.cover || item.video?.dynamicCover || "";

  return {
    shortcode: id, // Mantido como shortcode no CSV para preservar o esquema
    url: id ? `https://www.tiktok.com/@${username}/video/${id}` : "",
    username,
    type: "video",
    timestamp,
    taken_at: timestamp ? new Date(timestamp * 1000).toISOString() : "",
    views,
    likes,
    comments,
    duration,
    caption,
    thumbnail,
  };
}

// Faz requisição HTTP para a página do perfil e extrai o estado JSON.
async function fetchProfileData(username, onLog) {
  const url = `https://www.tiktok.com/@${username}`;
  onLog(`Acessando perfil: ${url}`);
  
  const res = await fetch(url, { headers: DEFAULT_HEADERS });
  if (!res.ok) {
    throw new Error(`Erro ao acessar página do TikTok: HTTP ${res.status} ${res.statusText}`);
  }
  
  const html = await res.text();
  
  // Estratégia 1: Extrair a tag __UNIVERSAL_DATA_FOR_VAR__
  let match = html.match(/<script id="__UNIVERSAL_DATA_FOR_VAR__" type="application\/json">([\s\S]*?)<\/script>/);
  if (match) {
    try {
      const data = JSON.parse(match[1]);
      return data;
    } catch (e) {
      onLog("Falha ao parsear __UNIVERSAL_DATA_FOR_VAR__ JSON.");
    }
  }

  // Estratégia 2: Extrair a tag SIGI_STATE (estrutura legada que ainda aparece)
  match = html.match(/<script id="SIGI_STATE" type="application\/json">([\s\S]*?)<\/script>/);
  if (match) {
    try {
      const data = JSON.parse(match[1]);
      return { _sigi_state: data };
    } catch (e) {
      onLog("Falha ao parsear SIGI_STATE JSON.");
    }
  }

  throw new Error("Não foi possível encontrar a tag de script com dados do perfil. TikTok pode ter bloqueado a requisição (CAPTCHA).");
}

/**
 * Coleta os vídeos de uma conta pública do TikTok.
 *
 * @param {string} username
 * @param {object} [opts]
 * @param {number} [opts.maxPages=Infinity] limite de páginas (no TikTok sem auth, costumamos pegar só a primeira página com ~30 posts)
 * @param {(msg:string)=>void} [opts.onLog] callback de log
 */
export async function fetchAccountVideos(username, opts = {}) {
  const { onLog = () => {} } = opts;
  const errors = [];
  const videos = [];
  const seen = new Set();
  
  let userId = null;
  let totalMedia = null;
  let isPrivate = false;

  try {
    const rawData = await fetchProfileData(username, onLog);
    
    // Tratamento para __UNIVERSAL_DATA_FOR_VAR__
    const defaultScope = rawData?.["__DEFAULT_SCOPE__"];
    const userDetail = defaultScope?.["webapp.user-detail"];
    const itemList = defaultScope?.["webapp.user-post-list"]?.itemList || userDetail?.itemList || [];
    
    const user = userDetail?.userInfo?.user;
    const stats = userDetail?.userInfo?.stats;

    if (user) {
      userId = user.id;
      isPrivate = user.privateProfile === true;
      totalMedia = stats?.videoCount ?? null;
      onLog(`Perfil @${username} (id=${userId}) — total de vídeos: ${totalMedia ?? "?"}${isPrivate ? " [PRIVADO]" : ""}.`);
    } else if (rawData?._sigi_state) {
      // Fallback para SIGI_STATE
      const state = rawData._sigi_state;
      const userModule = state.UserModule?.users?.[username];
      const statsModule = state.UserModule?.stats?.[username];
      itemList.push(...(Object.values(state.ItemModule || {})));
      
      if (userModule) {
        userId = userModule.id;
        isPrivate = userModule.privateProfile === true;
        totalMedia = statsModule?.videoCount ?? null;
        onLog(`[SIGI] Perfil @${username} (id=${userId}) — total de vídeos: ${totalMedia ?? "?"}.`);
      }
    }

    if (isPrivate) {
      errors.push("Conta privada: o TikTok não expõe mídias de contas privadas publicamente.");
    }

    let addedVideos = 0;
    for (const item of itemList) {
      const v = itemToVideo(item, username);
      if (v.shortcode && !seen.has(v.shortcode)) {
        seen.add(v.shortcode);
        videos.push(v);
        addedVideos++;
      }
    }
    onLog(`Coletados ${addedVideos} vídeos do feed inicial do TikTok.`);
    
  } catch (err) {
    errors.push(`Erro no scraping do TikTok: ${err.message}`);
    onLog(`Erro na extração de vídeos do TikTok: ${err.message}`);
  }

  // Ordena do mais novo para o mais antigo.
  videos.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  return {
    username,
    userId,
    totalMedia,
    isPrivate,
    videos,
    pagesFetched: 1,
    errors,
  };
}
