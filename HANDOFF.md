# Vitrine: documento de passagem para o Claude Code

Leia este arquivo inteiro antes de fazer qualquer coisa. O arquivo `vitrine-prototipo.html` (na mesma pasta) é o protótipo funcionando. Ele é a fonte da verdade para textos, telas e comportamento. Abra e leia o código dele antes de planejar.

## Quem sou eu e como trabalhar comigo

- Maya, estudante do ensino médio no Brasil, dona da marca de semijoias EMMY. Sou iniciante em programação.
- Explique cada passo em português simples, sem jargão. Quando precisar que eu faça algo (criar conta, copiar uma chave), diga exatamente onde clicar.
- Antes de decisões grandes (ferramenta, banco, custo), me explique as opções em poucas linhas e recomende uma.
- Faça por etapas pequenas. No fim de cada etapa, me diga como testar.
- Nos textos que eu leio: voz natural de estudante, frases curtas, sem travessões, sem vocabulário acadêmico, sem cara de texto de IA.

## O que é a Vitrine

Plataforma em português para organizar um negócio e manter o marketing ativo. Começa para a EMMY, depois vira um produto separado, pago (assinatura).

Diferencial que queremos: guiar quem está começando do zero e deixar o marketing ligado ao resto do negócio (finanças, jornada, conteúdo). Os concorrentes (ex.: planstead.app) são só planejadores de conteúdo. A graça futura é a personalização com dados reais (ver "Agentes").

Dois modos por negócio:
- **Estou começando**: mostra Jornada e Brainstorm.
- **Já tenho negócio**: esconde os dois e mostra "Meu negócio".

Uma conta pode ter vários negócios.

## Regras de design (não quebrar)

- Bonito, aconchegante e profissional. Não pode parecer feito por IA nem sem graça.
- Sem marrom, bege, mostarda ou laranja queimado. Cores vivas e variadas (rosa, azul, verde, lilás, turquesa).
- Sem cards com faixa colorida na lateral ou em cima.
- Sem confete. Animações só sutis.
- Menu em barra fina no topo: Início, Finanças, Meu negócio (ou Jornada e Brainstorm), Marketing. Dentro de Marketing: Ideias, Posts, Calendário, Galeria, Inspo. No canto: troca de negócio e Perfil.
- O logo do negócio aparece no bolinho do negócio na barra.
- Cor do app só em Perfil e conta.
- Fontes: Fraunces (títulos) e DM Sans (texto).
- Tem que funcionar no celular.

## Telas e comportamento

**Início**
- Semana de 7 dias. Posts são chips arrastáveis entre dias. Círculo marca como postado (risca o título). O × apaga (com desfazer), não gera outro no lugar.
- Faixa "Ideias guardadas": arrastar uma ideia para um dia cria o post; arrastar um post para a faixa guarda como ideia.
- To-do list (3 estados: não comecei, em andamento, feito; estrela marca meta). Resumo do mês (vendido, meta, posts da semana).
- Cards: Desafio da semana (um por semana, aceitar cria o post), Próximos passos, Sua inspiração.
- Resumo da semana: eu coloco as visualizações dos posts feitos e a IA resume o que funcionou e sugere a próxima semana. Botão "Gerar ideias com base nisso".
- Botão "Surpreenda-me" monta a semana com ideias.

**Finanças** (abas Resumo, Vendas, Preço e custos, Aprender)
- Resumo: vendido, lucro, custos fixos, sobrou; meta do mês com barra; ponto de equilíbrio.
- Vendas: registrar venda; gráfico dos 6 meses clicável; clicar num mês mostra o gráfico dia a dia dele e a lista daquele mês.
- Preço e custos: calculadora com foto do produto. Custo, embalagem, frete/outros, taxa (%), CAC (com ajuda "gastei X e vieram Y clientes"), valor fixo dentro do preço, quantidade por mês, opção de incluir custos fixos. Pensar por margem, markup ou "já sei o preço". Salvar produtos. Custos fixos mensais.
- Aprender: caixa "O que você quer aprender?" (a IA explica qualquer dúvida em linguagem simples) e mais de 30 termos clicáveis em temas (Custos, Preço e lucro, Clientes e vendas, Marketing, Começando). Os textos estão no objeto `TERMS` do protótipo.

Contas (variáveis: V = custo + embalagem + outros + CAC; E = valor fixo no preço; F = custo fixo mensal dividido pelas peças, se incluído; B = V + E + F):
- Margem: preço = B / (1 − taxa − margem)
- Markup: preço = B × (1 + markup)
- Lucro por peça = preço − B − preço × taxa
- Ponto de equilíbrio = arredondar para cima (custos fixos / (preço − V − E − taxa × preço))

**Meu negócio / Jornada**
- Abas "Sobre o negócio" e "Preferências de posts".
- Sobre o negócio: identidade (logo, até 4 cores, palavras de estilo) e cards de texto para eu escrever (modo começando: o que vou vender, para quem, diferencial, primeiras vendas, preço, divulgação; modo já tenho: os mesmos mais jeito de falar, o que mais vende, o que não quero, história). Botão "Me ajuda" por card e "Tópicos para o meu negócio" (a IA sugere mais cards).
- Tudo que eu escrevo aqui entra no contexto de todas as gerações da IA. Explicar isso na tela.
- Preferências de posts: nome, o que vende, Instagram, onde posta, "quero mais" / "não quero", cliente, assuntos, tom, conforto, objetivos, tempo por semana, posts por semana por tipo, dias de postar.

**Brainstorm** (só modo começando): o que gosta, o que faz bem, para quem quer vender, como gosta de trabalhar, dinheiro, tempo, texto livre. A IA sugere ideias de negócio; o × troca por outra; "Quero esse" preenche a Jornada.

**Marketing**
- Ideias: cards pequenos com bolinhas (Atrair/Conectar/Vender e formato). Clicar abre os detalhes (descrição, áudio, formato editável, plataformas, botões Criar roteiro, Na agenda, Guardar). Filtro "Formatos que eu quero" (Stories vem desligado). "Meu caderninho" vira ideias.
- Posts: faixa pequena de posts no topo; o post escolhido ocupa a tela. Formato editável, status (ideia, roteiro, gravar, pronto, postado), Criar roteiro (cria também a legenda), pedir mudança no roteiro, arquivos e legenda, ajuda para editar vídeo.
- Calendário mensal compacto, com check de postado.
- Galeria: fotos e vídeos da marca e aba de posts planejados com legenda.
- Inspo: área de soltar arquivos e 4 cartões (Perfil que admiro, Post que gostei, Estilo visual, Post meu que funcionou), mais "Tendências que vi".

Regras de conteúdo da IA:
- Três tipos de post: Atrair (gente nova), Conectar (vínculo), Vender. Mix semanal configurável (padrão 2/2/1).
- Stories são rápidos e informais (enquete, caixinha, momento do dia). Nunca sequência contando história. Narrativa e história são Reels.
- Evitar ideias batidas (3 erros, mitos, antes e depois). Preferir ângulos específicos do nicho.
- Nada que dependa de edição difícil. Falas naturais, sem texto de comercial.
- Legenda com emojis, falas sem emojis.
- Respeitar o que eu disse que não quero.

## Dados (hoje em localStorage e IndexedDB)

Ver `newAccount`/`loadData` no protótipo. Resumo do que precisa virar tabelas:
- Conta (nome, e-mail, cor) e vários Negócios por conta.
- Negócio: nome, produto, modo, instagram, plataformas, logo, cores, estilo, mix, dias, questionário, cards da jornada, brainstorm, caderninho.
- Posts: título, ideia, data, formato, funil, plataformas, status, roteiro, legenda, visualizações, arquivos.
- Ideias guardadas, inspirações, tendências anotadas, galeria, tarefas (com meta).
- Finanças: vendas, produtos salvos, custos fixos, meta do mês, CAC por mês.
- Arquivos (fotos e vídeos) vão para armazenamento de arquivos, não para o banco.

## Como construir (ordem)

Recomende a stack e me explique em poucas linhas. Sugestão inicial: Next.js, Supabase (login, banco e arquivos) e a API da Anthropic chamada só pelo servidor, nunca pelo navegador.

1. Projeto no ar com o visual e as telas do protótipo, ainda com dados de teste.
2. Login (e-mail e senha, depois Google) e banco de dados no lugar do localStorage. Cada pessoa só vê os próprios dados.
3. Troca do `SAMPLE` do protótipo (as chamadas de IA) por chamadas no servidor. Guardar a chave em variável de ambiente. Limitar uso por conta.
4. Upload de fotos, vídeos e logo.
5. Resumo da semana com dados reais.
6. Agentes e skills (abaixo).
7. Assinatura paga (Stripe ou Mercado Pago) e limites por plano.
8. Conexão com o Instagram.

## Agentes e skills (o que mais quero)

Quero agentes pesquisando para entregar conteúdo atual e específico do nicho de cada negócio:
- **Radar de tendências**: o que está em alta em formatos, áudios e assuntos para o nicho. Fontes públicas e busca na web (Google Trends, TikTok Creative Center, busca). Ler Instagram e TikTok direto é limitado pelos termos deles, então avise antes de prometer.
- **Resumo da semana** com números reais da conta.
- Outros agentes que fizerem sentido (ideias, roteiros, legendas) usando as skills que eu vou adicionar.

Dados da conta do Instagram da pessoa só vêm pela API oficial da Meta (conta comercial, aprovação do app). Deixar para depois e me explicar o caminho.

## Primeira tarefa

Leia o protótipo, me diga em português simples o que entendeu e proponha o plano da etapa 1 e 2 com a stack recomendada. Só comece a construir depois que eu disser que pode.
