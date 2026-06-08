# tiktok-videos (MCP)

Servidor MCP em Node.js que acessa a **página pública/API do TikTok, sem
autenticação**, e coleta **todos os vídeos** de uma conta com as informações
básicas + **número de visualizações** e **número de curtidas**.

A lista é salva em `resources/videos/<conta>/lista.csv`, organizada por data de
publicação (**do mais novo para o mais antigo**). O MCP pode ser executado
várias vezes: a cada execução os vídeos mais recentes são inseridos no início e
as métricas dos já existentes são atualizadas.

## Como funciona

1. `GET https://www.tiktok.com/@<username>` — carrega a página pública do perfil.
2. Extrai o bloco de dados estruturados do JSON `__UNIVERSAL_DATA_FOR_VAR__` ou `SIGI_STATE` embutidos no HTML do perfil.
3. Mapeia e normaliza os posts públicos contendo visualizações, curtidas, comentários e o ID de cada vídeo.

Se ocorrer um erro de acesso (rate-limit, CAPTCHA, HTTP 4xx/5xx etc.), ele é
**ignorado**: a coleta para naquele ponto e tudo que já foi obtido é salvo.

## Ferramenta exposta

### `fetch_account_videos`

| Parâmetro  | Tipo   | Obrigatório | Descrição                                            |
|------------|--------|-------------|------------------------------------------------------|
| `username` | string | sim         | Nome de usuário (@) da conta pública do TikTok.      |
| `maxPages` | number | não         | Limite opcional de páginas a percorrer.              |

Retorna um resumo (vídeos coletados, novos, atualizados, total no arquivo e erros ignorados).

## Formato do CSV

Colunas: `shortcode, url, type, taken_at, timestamp, views, likes, comments,
duration, caption, thumbnail`.

- `taken_at`: ISO 8601 (UTC). `timestamp`: epoch em segundos (usado na ordenação).
- `views`: visualizações (`playCount`). `likes`: curtidas (`diggCount`).

## Instalação

```bash
cd resources/mcps/tiktok-videos
npm install
```

## Registro no Claude Code

```bash
claude mcp add tiktok-videos -- node /caminho/abs/resources/mcps/tiktok-videos/index.js
```

Ou, em um `claude_desktop_config.json` / `.mcp.json`:

```json
{
  "mcpServers": {
    "tiktok-videos": {
      "command": "node",
      "args": ["/caminho/abs/resources/mcps/tiktok-videos/index.js"]
    }
  }
}
```

Por padrão o CSV é gravado em `resources/videos/<conta>/lista.csv` (caminho
relativo à raiz do projeto, resolvido a partir da pasta do MCP). É possível
sobrescrever a pasta de saída com a variável de ambiente `OUTPUT_DIR`.

## Teste rápido (sem registrar)

```bash
printf '%s\n%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"t","version":"1"}}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"fetch_account_videos","arguments":{"username":"NOME_DA_CONTA"}}}' \
  | node index.js
```
