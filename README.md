# AnalisaTok: Pipeline de Análise e Síntese de Voz para Criadores

O **AnalisaTok** é uma ferramenta de inteligência artificial construída como um pipeline modular de **Model Context Protocol (MCP)** e **Skills do Claude**. Seu objetivo é realizar engenharia reversa do tom de voz, ganchos e estratégias de retenção de criadores de conteúdo no TikTok para criar um **perfil de voz autossuficiente**, capaz de reescrever qualquer roteiro de forma idêntica ao estilo do influenciador analisado.

---

## 🏗️ Arquitetura do Sistema

O pipeline é dividido em três fases executáveis de forma independente ou sequencial:

```mermaid
graph TD
    A[Perfil do TikTok] -->|1. Coleta: tiktok-videos MCP| B[(lista.csv)]
    B -->|2. Download: tiktok-top-videos-download MCP| C[Vídeos .mp4]
    C -->|3. Transcrição: script local / Whisper| D[Textos .txt]
    D -->|4. Análise: Skills de Comunicação| E[Mapeamento de Tom/Retenção]
    E -->|5. Síntese: tt-perfil-comunicacao Skill| F[Perfil Prescritivo .md]
```

### ⚙️ Funcionalidades e Componentes

1.  **Coleta (`tiktok-videos` MCP)**: Acessa e indexa metadados públicos de contas (visualizações, curtidas, comentários, id de vídeo).
2.  **Download (`tiktok-top-videos-download` MCP)**: Ordena a lista por curtidas e faz o download automático dos $N$ vídeos mais populares no formato `.mp4` resolvendo os links diretos em runtime pelo player embed.
3.  **Transcrição (`video-transcricao` MCP ou Script Local)**: Extrai o áudio dos vídeos locais com o `ffmpeg` e gera transcrições de texto limpas.
4.  **Análise e Consolidação (Skills de Comunicação)**: Conjunto de prompts estruturados para destilar ganchos, retenção, storytelling e vocabulário, sintetizando tudo em um arquivo de perfil de comunicação `.md` altamente prescritivo e reutilizável.

---

## 🚀 Como Configurar o Projeto

### Pré-requisitos
*   **Node.js** (v18+) instalado.
*   **Python 3** com as bibliotecas `SpeechRecognition` e `pydub` instaladas (para transcrição local):
    ```bash
    pip install --break-system-packages SpeechRecognition pydub
    ```
*   **ffmpeg** instalado no sistema (essencial para extração e processamento de áudio).

### 1. Clonar e Instalar as Dependências dos MCPs
Navegue até cada pasta de servidor MCP em `resources/mcps` e execute a instalação de dependências:

```bash
# Servidor de coleta de vídeos
cd resources/mcps/tiktok-videos
npm install

# Servidor de download de vídeos
cd ../tiktok-top-videos-download
npm install
```

---

## 📝 Guia de Execução do Pipeline

1.  **Coletar Dados da Conta**:
    Chame a ferramenta `fetch_account_videos` fornecendo o nome de usuário do TikTok (ex: `username`). Ela criará a pasta `resources/videos/username/lista.csv`.
2.  **Baixar os Principais Vídeos**:
    Chame a ferramenta `download_top_videos` apontando para o arquivo `lista.csv` e informe quantos dos vídeos mais curtidos deseja baixar (ex: `count: 5`).
3.  **Transcrever os Vídeos (Local e Gratuito)**:
    Execute o script de transcrição integrado passando a pasta do criador como argumento:
    ```bash
    python3 resources/scripts/transcribe.py resources/videos/username
    ```
    Ele criará os arquivos `.txt` ao lado de cada vídeo automaticamente de forma livre de chaves de API.
4.  **Gerar Perfil de Comunicação**:
    Invoque as skills de análise e síntese descritas na seção abaixo para consolidar as transcrições.

---

## 🧠 Como Usar as Skills do Claude

As **Skills** são diretrizes especialistas localizadas na pasta `.claude/skills/`. Elas agem como "lentes" de inteligência artificial aplicadas sobre as transcrições do criador.

### Catálogo de Skills Disponíveis
*   `tt-contexto`: Define a gramática de viralização do TikTok. É a base de contexto que as outras analíticas utilizam.
*   `tt-analise-ganchos`: Disseca os primeiros 2 segundos dos vídeos, classificando os tipos de hooks usados.
*   `tt-analise-retencao`: Analisa as alavancas do corpo do vídeo (cliffhangers, listas, mudanças de ritmo).
*   `tt-analise-storytelling`: Reconhece a estrutura dos arcos de roteiro e o uso de personagens.
*   `tt-analise-vocabulario`: Mapeia gírias, bordões e termos proibidos do criador.
*   `tt-perfil-comunicacao`: Consolida todas as análises anteriores em um guia prescritivo e autossuficiente.

### Como Chamar Cada Skill
Basta pedir ao Claude no chat que execute a análise apontando para o diretório de dados do criador:

*   **Para Ganchos**:
    > *"Claude, use a skill tt-analise-ganchos na pasta resources/videos/username para criar o arquivo tt-analise-ganchos.md"*
*   **Para Retenção**:
    > *"Claude, use a skill tt-analise-retencao na pasta resources/videos/username para criar o arquivo tt-analise-retencao.md"*
*   **Para Storytelling**:
    > *"Claude, use a skill tt-analise-storytelling na pasta resources/videos/username para criar o arquivo tt-analise-storytelling.md"*
*   **Para Vocabulário**:
    > *"Claude, use a skill tt-analise-vocabulario na pasta resources/videos/username para criar o arquivo tt-analise-vocabulario.md"*
*   **Para Geração do Guia Consolidado**:
    > *"Claude, execute a skill tt-perfil-comunicacao com base nas análises da pasta resources/videos/username e reescreva o arquivo perfil-username.md"*

---

## 🛠️ Possíveis Problemas e Soluções

| Problema | Causa Provável | Solução Passo a Passo |
| :--- | :--- | :--- |
| **Erro ou retorno vazio na coleta (`fetch_account_videos`)** | Proteções contra robôs, captchas ou login walls do TikTok. | Acesse o perfil pelo navegador, copie a URL dos 5 a 10 vídeos mais relevantes e crie/preencha manualmente o arquivo `lista.csv` na pasta do criador. |
| **Erro `403 Forbidden` ou `410 Gone` no Download** | As URLs diretas do TikTok expiram após algumas horas. | Execute a etapa de download logo após a raspagem ou atualize os links das URLs acessando novamente os links de embed. |
| **Erro `401 Unauthorized` (Whisper API)** | Chave de API da OpenAI inválida ou não configurada no `.env`. | Utilize o script de transcrição offline gratuito: rodando `python3 resources/scripts/transcribe.py resources/videos/username`. |
| **Erro de Requisição / Bloqueio na Transcrição Gratuita** | Rate limit na API pública do Google por excesso de requisições consecutivas. | Limite sua amostragem de análise. Colete apenas de **5 a 10 vídeos** virais por criador. Isso é suficiente para criar uma representação exata de voz. |

---

## 🔒 Licença

Este projeto está licenciado sob a licença MIT.
