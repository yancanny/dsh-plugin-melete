# Histórico de alterações

## [Unreleased]

- Os nove README agora identificam a edição Mneme Pro.
- Concorrência adaptativa e resiliência por domínio (zero tokens extras): `1` local, até `5` na nuvem (`5→2→1` em `429`); Memória sobe para a onda 1 e uma falha isolada não descarta o restante. Passo 02 destaca o julgamento central, 04 refina etiquetas e recomendação, 05 remove duplicatas e o layout de erro/cadeado foi ajustado.
- O Espaço de Memória agora lê o fluxo cronológico real em vez de resumir cartões já analisados: escolhe primeiro alguns acontecimentos marcantes, evita repetição entre `summary` e `beats`, torna `lead` opcional e remove os selos `H1.2 →`.
- Carta da IA agora em duas etapas: primeiro escreve uma carta pessoal guiada pelo ritmo e por âncoras selecionadas (pergunta final e P.S. opcionais); depois desenha 3–4 pequenos presentes SVG saneados sem ícones prontos.
- A coluna direita reúne Notas de margem (tracejado frio) e grade 2×2 de presentes (brilho quente na frase correspondente); «Do outro lado» fixa um jogo por edição (75% jogo da velha / avião de papel; 25% minijogo em `<iframe>` isolado, apenas Reiniciar).
- Base de desenvolvimento atualizada para **0.9.5 · Mneme Pro**.
- Adicionado o passo 01 (Memória) em gavetas de arquivo: linhas principais, paralelas, bilhetes e pontas abertas com fixar, ocultar e nota curta.
- Indicadores de espera alinhados em grade simétrica `4 + 4` e visual mais leve no dossiê do Autorretrato.
- Barra lateral fixa na Carta da IA com sumário, progresso, atalhos das notas e canto discreto «Do outro lado» com cursor de IA pausável.
- Exportações refeitas para 5 passos: máximo de **9 imagens** e HTML estático completo com prévia PNG da escultura.
- Alívio visual e microvisualizações: Memória usa curva de densidade SVG, barra proporcional de 3 segmentos, marcadores geométricos, citações ao clicar e menu `⋯`; Colaboração adiciona matriz de pontos da IA, microeixos e resumo de cobertura discreto; Carta da IA adota cabeçalho monocromático, margem sem moldura e régua vertical de leitura; Autorretrato segue o tema claro/escuro com apenas o botão de trocar obra, etiquetas de uma linha e barras de pistas; Revisão livre harmoniza as cores com o tema e oculta os prédios estáticos ao fundo.
- Nuvem de pontos de alta precisão e menos legendas: o acabamento Gesso foi removido, mantendo `40.000` pontos transparentes (tinta escura no claro, ouro quente no escuro) e curvas de nível com aparência idêntica ao girar ou parar; três legendas extras do Autorretrato foram removidas; o subtítulo do passo 05 virou «Caleidoscópio» e a base, o perfil IA e o bilhete aparecem apenas em «Tudo».

- O histórico da revisão tem cinco passos. A colaboração usa cartões de vidro nesta ordem: seu modo, a IA e o vínculo social. Abrir um cartão mostra uma janela de diagnóstico que dá para folhear.
- Na revisão livre, a página escrita pela IA chama-se «Perfil IA» e a verificação do modelo, «Assinatura IA».
- Os cinco passos já não mostram a borda branca do botão do sistema. No claro e no escuro, os cartões e a capa usam uma borda sólida e discreta.
- O passo 04 (Autorretrato) abre diretamente sem selo e em duas camadas distintas: até 8 placas lúdicas de museu ao redor da escultura e um dossiê comportamental e psicológico objetivo abaixo com diálogo centralizado.
- O acabamento tinta foi removido do ateliê (ficam gesso, noite e curvas). A nuvem de pontos e as curvas usam oclusão estrita por profundidade para ocultar partes traseiras.
- O passo 03 (Carta da IA) agora é uma fala livre de um parceiro franco: por padrão lê toda a revisão sem temas nem estrutura pré-definidos (com opção «Somente pública»), blocos livres, notas de margem verificadas, assinatura real da IA e geração sob demanda.
- Corrigido ponto solto após remover a frase de evento no diálogo e alinhados os contrastes claro/escuro nas janelas e no rodapé.
- Os cartões da colaboração ficaram opacos: o desenho de fundo já não aparece por trás.
- Ao abrir um cartão, a nota cobre o ecrã e fica ao centro. A nota da etiqueta fecha-se quando o ponteiro sai. Obrigado ao Clever530 por apontar isto.

## 0.9.0 — 2026.12.21 · Prisma Max

- Com material suficiente, a reflexão livre costuma ter 6 a 9 cartões no modo equilibrado e 8 a 12 no avançado. As colunas se ajustam à altura real ao expandir, filtrar ou redimensionar.
- Novo espaço independente de Autorretrato (fora da cota comum): sorteia 2 direções criativas reduzindo repetições recentes, aceita vinheta SVG estática segura, recado copiável manualmente (nunca reinjetado automaticamente) e colofão verificado do modelo ocultável no compartilhamento.
- Novo espaço independente de Bilhete (0–1 por edição) sobre um momento concreto com citação expansível.
- Corrigidos o alinhamento do colofão, aspas e assinaturas duplicadas, e sincronizados os rótulos de versão.

## 0.7.1 — 2026.12.21 · Prisma Max

- A seção “Mais” da página inicial começa recolhida. Abra-a para selecionar o modo de reflexão livre com dois botões arredondados. Sua escolha é salva automaticamente.
- As quatro abas principais mantêm a posição ao trocar de página. A seleção de data e o botão de compartilhar e exportar ficam na mesma barra e passam para a linha seguinte em painéis estreitos.

## 0.7.0 — 2026.12.21 · Prisma Max

- Corrigida a exportação PNG que unia várias páginas em tiras muito longas: agora cada página é salva como um PNG separado e nítido.
- Adicionados 9 novos artefatos oficiais ao caleidoscópio (rótulo de ingredientes, recorte/furo, aplauso emprestado SOLO, créditos, dominó, dicionário volvelle, eco, poema apagado e mapa do tempo) com estilo editorial claro/escuro e HTML sem JS.
- Simplificado «Mais» na tela inicial (sem submenu «Avançado») e adicionado modo de criação livre: Equilibrado (~25%) ou Destaque (~25–50%).
- Prioridade a momentos contraintuitivos com evidências, avisos honestos quando não há continuação e validação de qualidade SVG.

## 0.6.0 — 2026.12.20 · Prisma Max

- Mudança importante: ao remover caminhos de layout antigos, a edição sobe de Pro para **`Melete 2026.12.20 · Prisma Max`**. Arquivos antigos não são apagados automaticamente; exporte para HTML ou PNG antes de atualizar se quiser preservar o layout anterior.
- Cartões de compartilhamento em 3 camadas: quando há `shareMoment`, o `eventTitle` redundante é omitido (Título → Conclusão → Citação).
- Rótulos diretos para citações (9 idiomas) e correção da quebra vertical do botão «Expandir» no aviso de privacidade.

## 0.5.1 — 2026.12.20 · Prisma Pro

- Envelope de auto-observação: adiciona o aviso discreto «Clique para abrir» com leve reação no selo quando há carta disponível e remove o botão redundante «New World ↗» no topo.
- Ritmo de leitura e vozes por domínio: limita a exibição inicial a 4 cartões por domínio com arquivo completo recolhível; os filtros de direção alcançam também o arquivo e os selos exibem a forma da dimensão. Troca o molde fixo de títulos por frases variadas, permite observações francas pontuais em H e ao abrir I, leva o domínio A para uma auditoria direta sem jargão (modelo revisor nos detalhes expandidos) e diferencia os rótulos laterais por domínio.
- Correções e variedade na Reflexão livre: corrige a sobreposição vertical (`box-sizing: border-box` e remoção de `height: 100%`), equilibra linhas de 12 colunas, empilha cartões viráveis em Grid evitando cortes, estabiliza chaves ao filtrar, reduz o menu do prompt para 4–6 cartões e adiciona diagramas `flow` com layout automático.
- Limpeza dos README: simplifica a nota de idioma para nove idiomas sem destacar um em específico.

## 0.5.0 — 2026.12.20 · Prisma Pro

- Reflexão livre atualizada para o **caleidoscópio interativo Prisma Pro**: tom direto de parceiro, cartão inicial de gosto e decisões, e layout aleatório salvo entre 3 estilos (Editorial / Bento / Masonry). Inclui mapa mental, medidores, antes/depois, cartão giratório, espectro, matriz de pontos, divisão, lista, linha do tempo, citação e diagramas SVG estáticos filtrados.
- Capa enxuta com 10 estruturas de foco único e resumo de 2–3 frases recolhido por padrão.
- Versão única com eventos e citações curtas dos três domínios públicos (H/A/S), sem Auto-observação; mantida na exportação com aviso transparente.
- **Ativar reflexão livre por IA** movido para **Configurações** com nota `i` de privacidade; HTML offline e PNG exibem infográficos estáticos expandidos (máx. 4 páginas). Compatível com `blocks` anterior.

## 0.4.0 — 2026.12.20

- Adicionada a página «Reflexão livre» após a carta pessoal, gerada na mesma execução com cartão opcional com base real (ativa por padrão, desativável em Mais → Avançado, sem página vazia).
- Atualizados os cartões de compartilhamento e o HTML offline: título «Eu e a IA…» com a data original preservada ao reexportar, Reflexão livre a partir da página 2 (até 4 páginas) antes dos cartões padrão e um único rodapé melete-skill ao final (com link para o GitHub no HTML).
- A reflexão livre é exportada na íntegra quando cabe. Acima de quatro páginas, são priorizados os parágrafos completos escolhidos pela IA. O HTML inclui a auto-observação por padrão. Ao desativá-la, fica a reflexão livre baseada em cartões públicos.
- Mudança de licença: o código próprio do Melete passou de Apache-2.0 para MITNC-1.0 (licença personalizada de código disponível); contribuições externas prévias e versões anteriores mantêm Apache-2.0 e o guia permanece em CC BY 4.0.

## 0.3.8 — 2026.12.20

- Imagens longas compartilhadas não repetem mais o título do evento em cards de título duplo, a numeração interna não sobrepõe o emblema do sol/lua e exportações muito altas são divididas com segurança. O HTML detalhado offline preserva quebras de parágrafo e traduz os títulos de domínio nos 9 idiomas. Ao selecionar inglês, as notas de atualização nas definições aparecem apenas em inglês.

## 0.3.7 — 2026.12.20 · 明辨 Plus

- Na página inicial, Iniciar e Mais têm a mesma largura. Abrir Mais mantém o botão no lugar. Os seletores de data e modelo cabem em barras laterais estreitas. Nos relatórios HTML offline, títulos longos e abas quebram linhas em telas pequenas. A navegação não cobre mais o título da seção de destino.

## 0.3.6 — 2026.12.16 · 明辨 Plus

Fazendo hora extra, vi que RonnyHe mencionou que resumiria o uso de IA deste ano; entrei em pânico por um instante e percebi que preciso acelerar meu lançamento. Não dá mais para continuar polindo.

- O «明辨 Plus» completa títulos duplos, estado de progresso, área de configurações, cartões de método, verificação e a regra de publicação. Veja a explicação completa em chinês e inglês no CHANGELOG.

## 0.3.5 — 2026.12.16

- Os novos cartões de análise guardam separadamente o título do acontecimento (`eventTitle`) e um título de tipo baseado num juízo (`title`); o corpo é montado com o título do acontecimento como primeiro parágrafo. As análises existentes não mudam.

- Também melhoramos o progresso da análise, a área de configurações, o limite de fontes, a atribuição do modelo e o destaque e os exemplos dos cartões de método.

## 0.3.4 — 2026.12.15

- Corrige o botão «Ver diálogo original e contexto» nas evidências do cartão para abrir o trecho correspondente e restaura os estilos ausentes de links de citação e do paginador nas versões públicas.

## 0.3.3 — 2026.12.15

- Os cartões de revisão agora começam por um julgamento claro, não pelo resumo do evento; o evento concreto virou a primeira frase do texto. O cartão se abre no próprio lugar e mostra por que acontece, as evidências e os detalhes. Saem o painel lateral, a contagem de fontes, «Conferir» e o ornamento lateral em meia-lua.
- A página inicial retira o título «Vozes» para os cartões começarem mais acima; «Ferramentas e ambiente» fica logo antes do escopo.
- Os rótulos e critérios de direção foram reescritos em linguagem simples («O que sustenta o julgamento» / «Outra explicação»). As instruções pedem uma posição imparcial, mas uma conclusão explícita quando a evidência basta, e chamar a IA pelo termo habitual do idioma de saída, sem «isso» para se referir a ela.
- A tela de espera agora distingue varredura, leitura e preparação do resumo local, atualizando a contagem a cada 0,4 s. Durante a geração, cada um dos quatro domínios e a síntese mostram se estão na fila, em escrita ou concluídos.
- A seção Vozes da página inicial agora mistura cartões de IA e de amigos quase por igual. O subtítulo e o formulário de adicionar cartão foram removidos, e em telas largas os cartões ocupam toda a altura disponível.
- As cápsulas de período e de modelo agora têm a mesma largura, as bússolas das oito civilizações ganharam mais detalhes, e no DSH voltou a ser possível mover a janela arrastando a área superior do título.
- Mostra o progresso de leitura enquanto os registros locais são lidos. A contagem é feita no próprio computador e não adiciona chamadas ao modelo.
- O menu de modelos agora lista modelos de todos os provedores DSH registrados (incluindo sua conta DeepSeek e provedores configurados no app) e corrige um erro assíncrono ao iniciar uma revisão com um modelo diferente do padrão.

## 0.3.2 — 2026.12.12

- Depois de interromper uma revisão, o painel acompanha corretamente o progresso da próxima revisão iniciada.
- Agora é possível interromper uma análise em andamento sem salvar resultados parciais e reiniciar imediatamente. Em caso de falha, detalhes seguros de diagnóstico (etapa, status HTTP ou código de erro) aparecem sob a mensagem.
- Na página inicial, as figuras viram-se e continuam a fugir quando o ponteiro as segue. Depois regressam devagar ao lugar.
- Agradecemos a @Clever530 pela implementação original e pelos testes de interrupção e diagnóstico.

## 0.3.1 — 2026.12.10

- As referências são conferidas com o texto original antes de salvar. Se o registro de alterações não estiver disponível no idioma escolhido, ele aparece em inglês.
- Corrige uma falha do host DSH (`NO_ADAPTER`) ao carregar o painel ao chamar `llm.listModels(provider)` apenas com provedor válido e tratamento assíncrono seguro; aprimora a abertura direta de pastas.
- Adiciona suporte completo ao coreano (`한국어`) na interface, barra lateral (`복기`), prompts, catálogo de 16 métodos, exportação HTML interativa offline e todas as 62 entradas de Vozes.
- Adiciona histórico de alterações em 9 idiomas (`CHANGELOG.md` + `changelog/<lang>.md`), alternando automaticamente conforme o idioma ativo com fallback para inglês.
- Suaviza a órbita do Sol e da Lua em um arco contínuo com fade no horizonte, eliminando saltos ao meio-dia/meia-noite e cortes bruscos às 6:00/18:00.
- Acelera a geração com referências curtas em memória (`[E01]` + verificação por âncora curta, retrocompatível), prefixo compartilhado nos três domínios públicos para Prefix Cache (mantendo Auto-observação estritamente isolada) e cache local incremental de sessões.

## 0.3.0 — 2026.12.09 Kairos Pro

- Simplifica a tela inicial com Cápsula do Tempo, Cápsula de Modelo e a transição «Entrar no espaço-tempo» com oito mostradores.
- Unifica compartilhamento e exportação de HTML interativo detalhado e corrige a abertura de pastas no Windows, macOS e Linux.

## 0.2.0

- Revisão anual ou personalizada em quatro domínios, exportação PNG/HTML offline, catálogo Seu Novo Mundo e verificação de atualizações.
