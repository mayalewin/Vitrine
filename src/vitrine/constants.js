// Textos fixos e listas da Vitrine (vieram do protótipo).
// Mudar um texto aqui muda em todas as telas.

export const STATUS=[
 ['ideia','Ideia','Só o tema, sem roteiro'],
 ['roteiro','Roteiro','Escrevendo e ajustando'],
 ['gravar','Para gravar','Roteiro pronto'],
 ['pronto','Pronto para postar','Gravado, com arquivos e legenda'],
 ['postado','Postado','Já está no ar']
];
export const NEXTST={roteiro:['gravar','Pronto para gravar'],gravar:['pronto','Já gravei'],pronto:['postado','Já postei']};
export const FUNNEL=[['atrair','Atrair'],['conectar','Conectar'],['vender','Vender']];
export const FORMATS=['Reels','Carrossel','Stories','Foto','Vídeo longo'];
export const DOW=['seg','ter','qua','qui','sex','sáb','dom'];
export const MONTHS=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
export const PALETTES=[['Rosa',335,50],['Framboesa',348,48],['Ameixa',318,38],['Lilás',265,55],['Índigo',234,52],['Azul',210,48],['Turquesa',184,36],['Verde',156,34]];
export const AGES=['Adolescentes','18 a 24 anos','25 a 34 anos','35 a 50 anos','Mais de 50'];
export const TOPICS=['Bastidores','Dicas e cuidados','Estilo e inspiração','Histórias de clientes','Lançamentos','Dia a dia da marca','Conteúdo educativo','Humor'];
export const TONES=['Leve e divertida','Delicada','Elegante','Direta','Acolhedora','Ousada','Educativa'];
export const COMFORT=['Aparecer falando na câmera','Só mostrar o produto','Mostrar as mãos e o processo','Escrever textos e carrosséis','Vídeos simples, sem edição complicada'];
export const GOALS=['Ganhar seguidores','Vender mais','Lançar um produto','Criar uma comunidade'];
export const TIMES=['Até 1 hora','2 a 4 horas','5 horas ou mais'];
export const SCRIPTS={
 'Reels':'Gancho (a primeira frase, nos 3 primeiros segundos):\n\nCena 1\nMostrar:\nFalar:\n\nCena 2\nMostrar:\nFalar:\n\nCena 3\nMostrar:\nFalar:\n\nChamada final (falar):\n\nLegenda (aqui pode usar emojis):\n\nHashtags:',
 'Carrossel':'Capa (uma promessa clara):\n\nSlide 2:\n\nSlide 3:\n\nSlide 4:\n\nSlide 5:\n\nÚltimo slide (chamada para ação):\n\nLegenda (aqui pode usar emojis):',
 'Stories':'O que mostrar (foto ou vídeo curto do momento):\n\nTexto na tela:\n\nEnquete, caixinha ou figurinha (qual e com que pergunta):',
 'Foto':'Ideia da foto e cenário:\n\nLuz e enquadramento:\n\nLegenda (aqui pode usar emojis):\n\nChamada final:',
 'Vídeo longo':'Introdução (falas):\n\nParte 1 (mostrar e falar):\n\nParte 2 (mostrar e falar):\n\nFechamento (falas):'
};
export const TPL=[
 ['atrair','Reels','Uma peça, três pessoas usando de jeitos diferentes','Mostre a mesma peça em três estilos de pessoa ou de look. A comparação prende sem precisar de edição.'],
 ['atrair','Reels','O que tem na bolsa de quem usa {produto}','Esvazie uma bolsa na mesa e vá mostrando item por item. Mostra o estilo de vida sem fazer propaganda.'],
 ['atrair','Foto','Um detalhe de {produto} bem de pertinho','Uma foto tão perto que quase vira abstrata. Quem vê quer descobrir o resto no perfil.'],
 ['atrair','Reels','Tentei descrever {produto} sem usar a palavra {produto}','Descreva olhando para a câmera, com humor, e só revele no final. Dá para gravar de uma vez só.'],
 ['atrair','Reels','O som de abrir um pedido da {marca}','Grave de perto o barulho do papel, do zíper e da caixa. Sem fala, só som e mãos.'],
 ['atrair','Carrossel','Dicionário de {produto}: palavras que só quem usa entende','Uma palavra por slide, com o significado do seu jeito. Gera marcação de amiga.'],
 ['atrair','Reels','Perguntei na rua o que a pessoa pensa quando vê {produto}','Pergunte para três pessoas conhecidas e junte as respostas. O vídeo se monta sozinho.'],
 ['atrair','Foto','A peça que mais me perguntam e quase ninguém leva','Fale da peça injustiçada da loja, com uma foto bonita e uma legenda sincera.'],
 ['conectar','Stories','Duas verdades e uma mentira sobre a {marca}','Escreva três frases e deixe a enquete adivinhar qual é a mentira.'],
 ['conectar','Reels','A primeira coisa que vendi e quem comprou','Conte a primeira venda como história, com nome e cena. Sem roteiro decorado.'],
 ['conectar','Reels','O que eu faria diferente se começasse a {marca} hoje','Três coisas, ditas de forma direta. A sinceridade aproxima mais que qualquer produção.'],
 ['conectar','Stories','Votação: qual peça entra na próxima coleção?','Mostre duas opções e deixe quem segue decidir. A pessoa se sente parte.'],
 ['conectar','Foto','Minha mesa de trabalho agora, sem arrumar','Uma foto da bagunça real do dia, com uma legenda curta sobre o que está acontecendo.'],
 ['conectar','Carrossel','Linha do tempo da {marca}: do primeiro rascunho até hoje','Um marco por slide, com foto antiga. Mostra o caminho e dá carinho pela marca.'],
 ['conectar','Reels','Uma mensagem de cliente que me fez sorrir','Mostre o print (com permissão) e conte o que sentiu. Prova social sem cara de propaganda.'],
 ['vender','Reels','Uma peça, uma história: por que ela existe','Conte de onde veio a ideia daquela peça enquanto mostra ela de vários ângulos.'],
 ['vender','Foto','A peça em três luzes: manhã, janela e noite','Três fotos do mesmo produto em luzes diferentes. Mostra como ele muda e dá vontade de ter.'],
 ['vender','Reels','Presente para quem diz que não quer nada','Monte uma sugestão de presente com a peça e a embalagem, e fale o preço no final.'],
 ['vender','Carrossel','Como escolher a peça certa em 3 perguntas','Três perguntas simples que levam a uma peça, com o link no último slide.'],
 ['vender','Stories','Sobraram poucas unidades de {produto}','Um story só, com a foto das que sobraram e a caixinha aberta para reservar.'],
 ['vender','Stories','Qual vai ser o próximo lançamento? Vote','Uma enquete rápida com duas opções. Quem vota já fica querendo comprar.'],
 ['conectar','Stories','Me pergunta qualquer coisa sobre {produto}','Abra a caixinha de perguntas e responda as melhores nos próximos stories.'],
 ['conectar','Stories','Como está o meu dia na {marca} agora','Uma foto ou vídeo curto do momento, sem arrumar, com uma enquete simples.'],
 ['atrair','Stories','Isso ou aquilo: qual {produto} você escolhe?','Duas opções lado a lado e a enquete. Rápido de fazer e de responder.'],
 ['atrair','Reels','Um dia inteiro de pedidos da {marca} em 20 segundos','Grave pedaços do dia, do pedido à embalagem, e junte sem pressa.'],
 ['vender','Reels','Três jeitos de usar a mesma peça','Mostre a peça em três situações do dia a dia, com uma frase curta em cada.'],
 ['conectar','Reels','A história de como a {marca} começou','Conte olhando para a câmera, do jeito que contaria para uma amiga. Aqui sim vale uma história com começo, meio e fim.'],
 ['vender','Reels','Quanto tempo uma peça leva até chegar na sua mão','Mostre as etapas do pedido, do clique até a entrega, em cenas curtas.'],
 ['vender','Reels','Escolhendo e embalando o pedido de uma cliente de verdade','Grave o pedido do começo ao fim, com a mensagem da cliente na tela (com permissão).']
];
export const STYLE='Escreva em português do Brasil, em linguagem de gente de verdade, direta e específica para esse nicho, com ritmo e personalidade. Evite clichês e aberturas batidas como "Você sabia que", "Gente, olha só", "Hoje eu vim te contar" ou "Prepare-se". Não use travessões, markdown (nada de #, asteriscos ou negrito) nem tom de propaganda.';
export const EMOJI_RULE='Nas falas e nas descrições de cena não use emojis. Na Legenda use emojis com naturalidade, alguns bem escolhidos.';
export const FORMAT_GUIDE={
 'Reels':'um Reels de 20 a 40 segundos, pronto para gravar. Estrutura: Gancho (a frase exata dos 3 primeiros segundos), depois Cena 1, Cena 2, Cena 3 (cada uma com "Mostrar:" e "Falar:" e a fala completa, palavra por palavra), Chamada final (também com a fala), Legenda e Hashtags (3 a 5).',
 'Carrossel':'um carrossel: Capa, 5 a 7 slides com o texto curto exato de cada um, último slide com chamada para ação e a Legenda.',
 'Stories':'um story rápido e informal (no máximo 2): o que mostrar, o texto exato na tela e uma enquete, caixinha de perguntas ou figurinha. Nada de contar história em partes, isso é coisa de Reels.',
 'Foto':'um post de foto: ideia da foto, cenário, luz, enquadramento, Legenda e chamada final.',
 'Vídeo longo':'um vídeo mais longo: Introdução, partes numeradas e Fechamento, tudo com as falas completas, palavra por palavra.'
};
export const PLATS=['Instagram','TikTok'];
export const DOWL=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
export const TKINDS=['Áudio','Formato','Assunto'];
export const INSP_CARDS=[
 {kind:'Perfil que admiro',cls:'f-atrair',fields:[['text','text','@perfil'],['note','text','O que você gosta nele']],file:false},
 {kind:'Post que gostei',cls:'f-conectar',fields:[['url','url','Cole o link do post'],['note','text','O que chamou sua atenção']],file:true},
 {kind:'Estilo visual',cls:'f-vender',fields:[['url','url','Link do Pinterest (opcional)'],['note','text','Cores, clima, cenário']],file:true},
 {kind:'Post meu que funcionou',cls:'',fields:[['note','text','Números e por que deu certo']],file:true}
];
export const PCLS={Instagram:'ig',TikTok:'tt'};
export const MKS=['ideias','posts','calendario','galeria','inspo'];
export const STL={todo:'Não comecei',doing:'Em andamento',done:'Feito'};
export const CHALS=[
 ['Mostre como você embala um pedido, do começo ao fim','Reels','conectar','Câmera de cima, sem falar. Só as mãos, o papel e o barulho da caixa.'],
 ['Uma peça, três jeitos de usar','Reels','vender','Mostre a mesma peça em três situações do dia, com uma frase curta em cada.'],
 ['Fale da peça que ninguém leva mas que você ama','Foto','atrair','Uma foto bonita e uma legenda sincera sobre por que ela merece mais amor.'],
 ['Mostre o primeiro rascunho de uma peça e como ela ficou','Carrossel','conectar','Slide 1 o desenho ou ideia, último slide a peça pronta.'],
 ['Responda a pergunta que mais te fazem','Reels','atrair','Olhando para a câmera, em até 30 segundos. Sem roteiro decorado.'],
 ['Monte um look completo com as suas peças','Foto','vender','Uma foto só, com a legenda dizendo o nome de cada peça.'],
 ['Mostre o que chegou de novo','Reels','vender','Abra a caixa do fornecedor ou o material novo e mostre a primeira reação.'],
 ['Conte como a sua marca começou','Reels','conectar','Aqui vale uma história com começo, meio e fim, do jeito que contaria para uma amiga.'],
 ['Faça um guia de como escolher a peça certa','Carrossel','atrair','Três perguntas simples que levam à peça ideal, com o link no último slide.'],
 ['Mostre uma cliente usando a peça (com permissão)','Foto','conectar','Uma foto real vale mais que qualquer propaganda.'],
 ['Compare duas peças parecidas','Carrossel','atrair','Quando escolher uma, quando escolher a outra. Ajuda quem está em dúvida.'],
 ['Mostre o que sobrou de uma coleção','Foto','vender','Uma foto das últimas unidades e a legenda avisando que não volta.']
];
export const TERMS={
 custo:['Custo da mercadoria','Quanto você paga para ter a peça pronta para vender. Pode ser o preço do fornecedor ou o material que você usou para fazer.'],
 fixo:['Custo fixo','Gasto que você tem todo mês, vendendo ou não. Por exemplo: assinatura de um app, domínio do site, ferramentas.'],
 variavel:['Custo variável','Gasto que aumenta a cada venda. Por exemplo: a própria peça, a embalagem e o frete.'],
 markup:['Markup','Quanto você soma em cima do custo. Se a peça custa R$ 20 e o markup é 100%, o preço é R$ 40.'],
 margem:['Margem de lucro','Quanto do preço fica de lucro. Se você vende por R$ 40 e ganha R$ 20, a margem é 50%.'],
 mm:['Margem e markup','Margem é quanto do preço vira lucro: vendeu por R$ 40 e ficou com R$ 20, a margem é 50%. Markup é quanto você soma em cima do custo: a peça custou R$ 20 e você cobrou R$ 40, o markup é 100%. O mesmo preço dá margem de 50% e markup de 100%, por isso confunde.'],
 cac:['CAC','É quanto custa conseguir um cliente novo. Se você gastou R$ 100 divulgando e vieram 5 clientes, o CAC é R$ 20.'],
 equilibrio:['Ponto de equilíbrio','Quantas peças você precisa vender no mês só para pagar os custos fixos. A partir daí, o que entra é lucro.'],
 ticket:['Ticket médio','O valor médio de cada compra. Se vendeu R$ 300 em 6 compras, o ticket médio é R$ 50.'],
 faturamento:['Faturamento','Tudo o que entrou de vendas, antes de tirar os custos. Lucro é o que sobra depois de pagar tudo.'],
 taxa:['Taxas','O que a maquininha, a plataforma de venda ou o banco descontam de cada venda. Escreva em porcentagem.'],
 b2c:['B2C','Vender para o consumidor final, ou seja, para pessoas comuns. Por exemplo: semijoias vendidas pelo Instagram.'],
 b2b:['B2B','Vender para outras empresas. Por exemplo: fornecer pulseiras para uma loja que vai revender.'],
 lucro:['Lucro','O que sobra de verdade depois de pagar o custo da peça, a embalagem, as taxas e os custos fixos.'],
 capgiro:['Capital de giro','O dinheiro que você precisa ter à mão para tocar o negócio no dia a dia: comprar material, pagar frete, repor estoque antes de receber das vendas.'],
 caixa:['Fluxo de caixa','O que entra e o que sai de dinheiro, mês a mês. Dá para ter lucro no papel e ficar sem dinheiro no caixa se os clientes pagam depois de você já ter gastado.'],
 psico:['Preço psicológico','Terminar o preço em 9,90 ou 7 em vez de redondo. Parece mais barato para quem vê, mesmo com diferença pequena.'],
 desconto:['Desconto e promoção','Cada 10% de desconto come muito mais que 10% do lucro. Antes de fazer promoção, confira se o preço novo ainda cobre o custo e as taxas.'],
 ltv:['LTV','É quanto um cliente deixa de dinheiro com você ao longo do tempo, somando todas as compras. Um cliente que volta vale muito mais que uma venda só.'],
 recompra:['Taxa de recompra','De cada 10 clientes, quantos compram de novo. Vender de novo para quem já conhece você costuma sair mais barato que conquistar gente nova.'],
 conversao:['Taxa de conversão','De cada 100 pessoas que veem seu produto, quantas compram. Se 200 pessoas viram e 4 compraram, a conversão é 2%.'],
 atacado:['Atacado e varejo','Varejo é vender uma peça para quem vai usar. Atacado é vender muitas de uma vez, para revender, com preço menor por peça.'],
 alcance:['Alcance','Quantas pessoas diferentes viram o seu post. Não é o mesmo que visualizações, que contam também quem viu mais de uma vez.'],
 engajamento:['Engajamento','Quanto as pessoas interagem com o post: curtir, comentar, salvar, compartilhar. Salvar e compartilhar pesam mais que curtir.'],
 nicho:['Nicho','Um público ou assunto específico. Semijoias para formatura é um nicho. Joias, em geral, não. Nicho pequeno costuma vender mais fácil.'],
 proposta:['Proposta de valor','A resposta curta para: por que comprar de você e não de outro? Pode ser o jeito de embalar, o preço, o estilo ou o atendimento.'],
 roi:['ROI','Quanto você ganhou de volta para cada real gasto. Gastou R$ 100 em anúncio e vendeu R$ 300, o retorno foi 3 vezes o que investiu.'],
 mei:['MEI','Microempreendedor Individual. Um jeito simples e barato de ter CNPJ, emitir nota e ter direitos de trabalhador. Tem limite de faturamento por ano.'],
 fornecedor:['Fornecedor','Quem vende para você o material ou as peças. Comparar pelo menos 3 antes de comprar costuma baixar o custo.'],
 sazonal:['Sazonalidade','Épocas em que a venda sobe ou cai, como Dia das Mães, Natal e Black Friday. Planejar estoque e posts antes ajuda a vender mais.'],
 estoque:['Estoque','As peças que você já tem prontas para vender. Comprar estoque demais prende dinheiro.']
};
export const WORKB=['Sozinha','Com amiga ou família','Em casa','Na rua ou presencial','Online','Horário flexível','Aparecendo na câmera','Sem aparecer'];
export const WHOB=['Amigas e colegas','Mulheres adultas','Jovens','Crianças e famílias','Empresas','Gente da minha cidade','Quem compra para presentear','Pets e seus donos'];
export const LIKES=['Moda e acessórios','Bolos e doces','Comida salgada','Beleza e cuidados','Arte e desenho','Artesanato','Tecnologia','Crianças','Animais','Plantas','Esportes e saúde','Casa e decoração','Estudos e ensino','Fotos e vídeos','Festas e eventos','Livros e escrita','Música','Games','Viagem','Moda sustentável'];
export const SKILLSB=['Criar com as mãos','Cozinhar','Escrever','Explicar coisas','Conversar e vender','Organizar','Mexer em computador','Fotografar e editar','Desenhar','Costurar','Planejar eventos','Cuidar de pessoas ou bichos'];
export const MONEYB=['Quase nada','Até R$ 500','R$ 500 a R$ 2 mil','Mais de R$ 2 mil'];
export const TIMEB=['Até 5 horas','5 a 15 horas','Mais de 15 horas'];
export const WANT=['Bastidores','Lançamentos','Histórias de clientes','Dicas','Humor','Vídeos curtos','Carrosséis','Fotos bonitas'];
export const DONT=['Aparecer falando','Dancinhas','Falar de preço','Trends de áudio','Textão','Vídeos longos'];
