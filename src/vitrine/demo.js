// Dados de exemplo da EMMY, para ver as telas cheias sem precisar digitar tudo.
// As datas são calculadas a partir de hoje, então a semana nunca fica vazia.

function pad(n) {
  return String(n).padStart(2, '0');
}
function iso(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function monday(d) {
  return addDays(d, -((d.getDay() + 6) % 7));
}
let seq = 0;
function id() {
  seq += 1;
  return 'demo' + seq.toString(36) + Math.random().toString(36).slice(2, 6);
}

const PRODUCTS = [
  { name: 'Brinco argola fina', cost: 12, pack: 3, other: 2, fee: 5, price: 49.9 },
  { name: 'Colar ponto de luz', cost: 18, pack: 3, other: 2, fee: 5, price: 69.9 },
  { name: 'Pulseira de bolinhas', cost: 9, pack: 3, other: 2, fee: 5, price: 39.9 },
];

function product(p) {
  const pid = id();
  const vc = p.cost + p.pack + p.other;
  return {
    id: pid,
    photo: '',
    name: p.name,
    price: p.price,
    vc,
    fee: p.fee,
    calc: {
      id: pid,
      photo: '',
      name: p.name,
      cost: String(p.cost),
      pack: String(p.pack),
      other: String(p.other),
      cac: '',
      adspend: '',
      adnew: '',
      fee: String(p.fee),
      extra: '',
      mode: 'preco',
      vals: { margem: '40', markup: '100', preco: String(p.price).replace('.', ',') },
      units: '20',
      inc: false,
    },
  };
}

// Vendas dos últimos 6 meses, crescendo aos poucos. Sem sorteio:
// o mesmo dia sempre gera as mesmas vendas.
function sales(products, today) {
  const out = [];
  const start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
  for (let d = new Date(start); d <= today; d = addDays(d, 1)) {
    const monthsAgo = (today.getFullYear() - d.getFullYear()) * 12 + today.getMonth() - d.getMonth();
    const n = (d.getDate() * 7 + d.getMonth() * 3) % 10;
    const chance = 3 + (5 - monthsAgo); // mais vendas nos meses recentes
    if (n >= chance) continue;
    const p = products[(d.getDate() + d.getMonth()) % products.length];
    const qty = n === 0 ? 2 : 1;
    const value = Math.round(p.price * qty * 100) / 100;
    out.push({
      id: id(),
      date: iso(d),
      desc: p.name,
      prod: p.id,
      qty,
      value,
      profit: Math.round((value - p.vc * qty - value * (p.fee / 100)) * 100) / 100,
    });
  }
  return out;
}

function post(o) {
  return {
    id: id(),
    title: o.title,
    idea: o.idea || '',
    date: o.date,
    format: o.format,
    pillar: o.pillar || '',
    funnel: o.funnel,
    plats: o.plats || ['Instagram'],
    platform: (o.plats || ['Instagram']).join(' e '),
    audio: o.audio || '',
    status: o.status || 'ideia',
    script: o.script || '',
    caption: o.caption || '',
    views: o.views || 0,
    prev: '',
    notes: '',
    brief: '',
    check: {},
  };
}

export function makeDemo(today) {
  const ws = monday(today);
  const day = (n) => iso(addDays(ws, n));
  const products = PRODUCTS.map(product);

  const posts = [
    post({
      title: 'O som de abrir um pedido da EMMY',
      idea: 'Grave de perto o papel de seda, o laço e a caixinha. Sem fala, só som e mãos.',
      date: day(-5),
      format: 'Reels',
      funnel: 'atrair',
      status: 'postado',
      views: 1840,
      plats: ['Instagram', 'TikTok'],
    }),
    post({
      title: 'Votação: qual peça entra na coleção de verão?',
      date: day(-3),
      format: 'Stories',
      funnel: 'conectar',
      status: 'postado',
      views: 312,
    }),
    post({
      title: 'Uma peça, três jeitos de usar: colar ponto de luz',
      idea: 'Mesma peça com camiseta branca, vestido de festa e uniforme da escola.',
      date: day(0),
      format: 'Reels',
      funnel: 'vender',
      status: 'postado',
      views: 960,
      pillar: 'Estilo e inspiração',
    }),
    post({
      title: 'Minha mesa de trabalho agora, sem arrumar',
      idea: 'Uma foto real da bagunça do dia, com uma legenda curta sobre o que está saindo.',
      date: day(2),
      format: 'Foto',
      funnel: 'conectar',
      status: 'pronto',
      pillar: 'Bastidores',
      caption: 'Quarta-feira de pedidos saindo 📦✨ Qual dessas você levaria?\n\n#semijoias #bastidores #pequenonegocio',
    }),
    post({
      title: 'Dicionário de semijoia: palavras que só quem usa entende',
      idea: 'Uma palavra por slide, com o significado do jeito da EMMY. Gera marcação de amiga.',
      date: day(4),
      format: 'Carrossel',
      funnel: 'atrair',
      status: 'roteiro',
      script:
        'Capa: Dicionário de semijoia (salva pra mandar pra amiga)\n\nSlide 2: Ponto de luz. A peça que vai com tudo, até com pijama.\n\nSlide 3: Banho. Não é de chuveiro, é a camada que deixa a peça dourada.\n\nSlide 4: Hipoalergênico. Pode usar sem medo de coceira.\n\nSlide 5: Mix de argolas. Quando uma só não basta.\n\nÚltimo slide: Qual palavra faltou? Conta nos comentários.\n\nLegenda (aqui pode usar emojis): Salva esse aqui 💛 e marca a amiga que fala "ponto de luz" toda hora',
    }),
    post({
      title: 'Presente para quem diz que não quer nada',
      idea: 'Monte o presente com a pulseira e a embalagem, e fale o preço no final.',
      date: day(6),
      format: 'Reels',
      funnel: 'vender',
      status: 'ideia',
    }),
    post({
      title: 'A peça que mais me perguntam e quase ninguém leva',
      date: day(9),
      format: 'Foto',
      funnel: 'atrair',
      status: 'ideia',
    }),
  ];

  return {
    mode: 'have',
    money: {
      goal: 2500,
      sales: sales(products, today),
      fixed: [
        { id: id(), name: 'Canva', value: 34.9 },
        { id: id(), name: 'Embalagens extras', value: 45 },
      ],
      products,
      mkt: {},
    },
    profile: { name: 'Maya', email: '', hue: 335, created: iso(addDays(today, -90)) },
    brand: {
      name: 'EMMY',
      product: 'semijoias delicadas',
      ig: 'emmy.semijoias',
      igPersonal: '',
      audience: 'gosta de peças delicadas para usar todo dia',
      voice: 'Leve e divertida, Delicada',
      pillars: ['Bastidores', 'Estilo e inspiração', 'Lançamentos'],
      platforms: ['Instagram', 'TikTok'],
      days: [0, 2, 4],
      mix: { atrair: 2, conectar: 2, vender: 1 },
      colors: ['#E0487F', '#F6C9D8', '#2A2438', ''],
      style: 'delicado, dourado, minimalista',
      q: {
        ages: ['18 a 24 anos', 'Adolescentes'],
        tones: ['Leve e divertida', 'Delicada'],
        comfort: ['Mostrar as mãos e o processo', 'Só mostrar o produto'],
        goals: ['Vender mais'],
        time: '2 a 4 horas',
        avoid: '',
        focus: '',
        deemph: '',
        diff: '',
        rules: '',
        extra: 'Meu carro-chefe são os colares. Quase não vendo anel.',
        want: ['Bastidores', 'Lançamentos'],
        dont: ['Dancinhas', 'Falar de preço'],
      },
    },
    inspirations: [
      { id: id(), kind: 'Perfil que admiro', text: '@perfil.que.admiro', note: 'Fotos com luz de janela e fundo limpo', url: '', img: '', media: '', isVideo: false },
    ],
    ideas: [
      { id: id(), title: 'O que tem na bolsa de quem usa semijoias', idea: 'Esvazie uma bolsa na mesa e mostre item por item.', audio: '', format: 'Reels', funnel: 'atrair', plats: ['Instagram'], pillar: 'Estilo e inspiração' },
      { id: id(), title: 'A primeira peça que vendi e quem comprou', idea: 'Conte a primeira venda como história, com nome e cena.', audio: '', format: 'Reels', funnel: 'conectar', plats: ['Instagram'], pillar: 'Bastidores' },
      { id: id(), title: 'Sobraram poucas pulseiras de bolinhas', idea: 'Um story com a foto das que sobraram e a caixinha para reservar.', audio: '', format: 'Stories', funnel: 'vender', plats: ['Instagram'], pillar: 'Lançamentos' },
    ],
    posts,
    trends: [
      { id: id(), text: 'Vídeo de arrumar a mesa em silêncio', kind: 'Formato' },
      { id: id(), text: 'Look para formatura', kind: 'Assunto' },
    ],
    goals: [],
    metrics: [],
    gallery: [],
    journey: {
      steps: [],
      tips: {},
      cards: [
        { id: 'o-que', title: 'O que vou vender', hint: 'Em uma ou duas frases.', ph: '', text: 'Semijoias delicadas, banhadas a ouro, para usar todo dia e para presentear.' },
        { id: 'para-quem', title: 'Para quem é', hint: 'Quem compraria? Idade, o que gosta, onde está.', ph: '', text: 'Meninas de 15 a 25 anos que gostam de peças pequenas e combinam tudo com tudo.' },
        { id: 'diferencial', title: 'Por que escolher o meu', hint: 'O que o seu tem que os outros não têm?', ph: '', text: 'Embalagem caprichada com bilhete escrito à mão e coleções pequenas que não voltam.' },
      ],
    },
    brain: { idea: '', likes: [], skills: [], money: '', time: '', extra: '', saved: [] },
    dump: '',
    hint: false,
    tasks: [
      { id: id(), text: 'Bater 2.500 em vendas no mês', note: '', done: false, state: 'doing', meta: true, date: iso(today) },
      { id: id(), text: 'Fotografar a coleção nova', note: '', done: false, state: 'todo', date: iso(today) },
      { id: id(), text: 'Responder as mensagens do direct', note: '', done: true, state: 'done', date: iso(today) },
      { id: id(), text: 'Comprar caixinhas de presente', note: 'Ver o fornecedor da 25 de Março', done: false, state: 'todo', date: iso(today) },
    ],
  };
}
