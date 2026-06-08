# AnalisaTok: Engenharia Reversa de Voz e Comunicação com IA

## 🎯 Objetivo do Projeto
O **AnalisaTok** foi criado para construir um pipeline inteligente capaz de minerar, analisar e sintetizar a identidade de comunicação de criadores no TikTok. A meta final é realizar engenharia reversa sobre a "receita de viralização" de qualquer perfil, gerando um **Guia de Voz e Estilo Prescritivo** e autossuficiente para que qualquer IA possa reescrever novos roteiros com a mesma identidade do influenciador analisado.

O pipeline foi estruturado para cumprir **5 objetivos sequenciais**:
1. **Mapeamento de Performance**: Listar os vídeos de uma conta cruzando métricas cruciais de engajamento (likes e views).
2. **Curadoria de Ouro**: Filtrar e baixar automaticamente os TOP 10 vídeos de maior sucesso do criador.
3. **Conversão Sensorial**: Transcrever o conteúdo falado dos vídeos locais.
4. **Consolidação do Corpus**: Agrupar as transcrições em um corpus de análise estruturado.
5. **Síntese da Voz**: Analisar e sintetizar o perfil completo de comunicação e comportamento (ganchos, retenção, storytelling e vocabulário).

---

## 🛠️ Como o Projeto Foi Criado (Metodologia e Ciclos)

Este projeto foi construído utilizando metodologias modernas de **AI-Assisted Development (Desenvolvimento Assistido por IA)**, dividida em ciclos incrementais e baseada em especificações formais.

### 📐 O Conceito de Spec (Especificação)
O conceito de **Spec** consiste em planejar e documentar rigorosamente as regras, entradas, saídas esperadas e limitações de cada etapa **antes de escrever qualquer linha de código**. 
* Cada etapa do pipeline passou por um ciclo contendo:
  1. **Especificação (Spec)**: Definição clara do objetivo do prompt e do script.
  2. **Codificação/Implementação**: Criação dos prompts de sistema e servidores MCP.
  3. **Execução e Teste de Estresse**: Validação na prática com perfis reais (como `@jessicaeoctavio`).
  4. **Análise de Resultados**: Identificação de gargalos (como bloqueios do TikTok ou chaves de API inválidas).
  5. **Refinamento**: Ajuste e melhoria de código. Passamos por **3 ciclos completos de refinamento** até atingir a estabilidade atual.

---

## 🗂️ Organização de Pastas do Projeto (`resources/`)
O repositório está estruturado de forma modular para organizar os artefatos de cada fase:
*   `resources/docs/`: Contém arquivos de visão geral, documentações e o manual explicativo.
*   `resources/mcps/`: Hospeda o código dos servidores Model Context Protocol customizados para o projeto.
*   `resources/prompts/`: Guarda as instruções de prompts de sistema divididos por fase do pipeline.
*   `resources/scripts/`: Scripts auxiliares do sistema (como o script local e gratuito de transcrição `transcribe.py`).
*   `resources/templates/`: Arquivos de template markdown utilizados como padrão para estruturar a análise.
*   `resources/videos/`: Armazena os metadados (`lista.csv`), vídeos `.mp4` baixados e transcrições geradas para cada perfil de teste.

---

## 🔌 O que é e Como Funciona o MCP (Model Context Protocol)?

O **Model Context Protocol (MCP)** é um protocolo aberto que funciona como uma "ponte de conexão" entre a inteligência artificial (LLM) e sistemas externos (como seu sistema de arquivos local, bancos de dados, APIs ou navegadores).

No **AnalisaTok**, os MCPs foram criados sob medida para automatizar as tarefas físicas que a IA não conseguiria realizar sozinha:
1.  **`tiktok-videos`**: Realiza o web scraping de metadados da conta desejada, gerando o arquivo `lista.csv`.
2.  **`tiktok-top-videos-download`**: Lê o CSV, resolve as URLs de CDN protegidas por meio do player de embed e faz o download automático dos arquivos `.mp4`.
3.  **`video-transcricao`** (e o script local `transcribe.py`): Extrai o áudio dos vídeos através do `ffmpeg` e os converte em arquivos de texto.

Para usar qualquer MCP registrado, basta dar a instrução correspondente ao modelo (ex: *"Colete a lista de vídeos da conta @username"*), e o cliente MCP se encarrega de acionar as ferramentas.

---

## 🧠 O Conceito e Uso de Skills (Lentes Especializadas)

As **Skills** são diretrizes especialistas de sistema (localizadas em `.claude/skills/`). Elas funcionam como **"lentes cognitivas"** altamente calibradas. Cada skill carrega o conhecimento teórico sobre uma dimensão do ecossistema viral do TikTok.

Quando aplicadas às transcrições brutas, elas removem a necessidade de análises vagas ou genéricas, forçando o modelo a julgar o conteúdo pela **gramática de viralização do TikTok** (foco em retenção, watch-time e tom casual).

### Como Utilizar as Skills
As Skills são invocadas diretamente no chat, apontando para a pasta onde as transcrições foram salvas:

*   **Lente de Ganchos (`tt-analise-ganchos`)**: Analisa as primeiras frases do criador para classificar a abertura (Ex: *"Claude, use a skill tt-analise-ganchos em resources/videos/jessicaeoctavio"*).
*   **Lente de Retenção (`tt-analise-retencao`)**: Identifica ganchos intermediários, mudadores de padrão (pattern interrupts) e CTAs de fechamento.
*   **Lente de Storytelling (`tt-analise-storytelling`)**: Mapeia o arco da história e o contraste sensorial (concreto vs. abstrato).
*   **Lente de Vocabulário (`tt-analise-vocabulario`)**: Extrai gírias, bordões e marcas da linguagem coloquial da pessoa.
*   **Consolidador Final (`tt-perfil-comunicacao`)**: Combina os quatro relatórios anteriores em um perfil de voz único, autossuficiente e prescritivo.

---

## 🏆 Resultado Final
Ao fim do pipeline, obtemos o **Perfil de Comunicação** completo do criador (como o gerado em `resources/videos/jessicaeoctavio/perfil-jessicaeoctavio.md`). 

Esse arquivo serve como uma "fórmula de reescrita": basta copiá-lo para uma nova conversa junto com uma copy genérica e instruir a IA: *"Reescreva esta copy utilizando as regras do perfil de comunicação fornecido"*. O novo texto sairá soando exatamente como o influenciador original.
