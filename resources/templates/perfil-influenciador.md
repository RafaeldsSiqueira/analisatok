# Geração do Perfil de Comunicação de {{NOME}}

> Template de geração de perfil de influenciador (TikTok).
> Substitua os placeholders antes de usar:
> - `{{NOME}}`: nome do criador (ex: Micha Menezes)
> - `{{CONTA}}`: @ da conta no TikTok, sem o @ (ex: michamenezes)
> - `{{SLUG}}`: identificador curto usado em pastas e arquivos (ex: michamenezes)

## Tarefas

### Fase 1: obtenção dos dados

- [ ] Obter a lista de vídeos do TikTok da conta @{{CONTA}} usando o MCP `resources/mcps/tiktok-videos`
- [ ] Obter os 10 melhores vídeos do TikTok da conta @{{CONTA}} usando o MCP `resources/mcps/tiktok-top-videos-download`
- [ ] Transcrever os vídeos usando o MCP `resources/mcps/video-transcricao`

### Fase 2: análise das transcrições

- [ ] Dentro da pasta das transcrições executar a skill `.claude/skills/tt-analise-ganchos` e criar um arquivo para armazenar o resultado da análise em `tt-analise-ganchos.md`
- [ ] Dentro da pasta das transcrições executar a skill `.claude/skills/tt-analise-retencao` e criar um arquivo para armazenar o resultado da análise em `tt-analise-retencao.md`
- [ ] Dentro da pasta das transcrições executar a skill `.claude/skills/tt-analise-storytelling` e criar um arquivo para armazenar o resultado da análise em `tt-analise-storytelling.md`
- [ ] Dentro da pasta das transcrições executar a skill `.claude/skills/tt-analise-vocabulario` e criar um arquivo para armazenar o resultado da análise em `tt-analise-vocabulario.md`
- [ ] Gere o arquivo final de perfil de comunicação usando a skill `.claude/skills/tt-perfil-comunicacao` com base nas análises anteriores no arquivo `perfil-{{SLUG}}.md`
