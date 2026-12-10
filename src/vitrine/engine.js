// Motor da Vitrine: monta as telas, guarda o estado e responde aos cliques.
// Veio do protótipo (vitrine-prototipo.html) quase sem mudanças de comportamento.
// Os textos fixos estão em constants.js, o salvamento em storage.js
// e a IA em ai.js.

import {STATUS, NEXTST, FUNNEL, FORMATS, DOW, MONTHS, PALETTES, AGES, TOPICS, TONES, COMFORT, GOALS, TIMES, SCRIPTS, TPL, STYLE, EMOJI_RULE, FORMAT_GUIDE, PLATS, DOWL, TKINDS, INSP_CARDS, PCLS, MKS, STL, CHALS, TERMS, WORKB, WHOB, LIKES, SKILLSB, MONEYB, TIMEB, WANT, DONT} from './constants';
import {loadIndex, saveIndex, readBusiness, writeBusiness, removeBusiness} from './storage';
import {getAI} from './ai';
import {makeDemo} from './demo';

var mounted=false;

export function mount(app){
if(mounted)return;
mounted=true;
/* ---------- utilidades ---------- */
function uid(){return Math.random().toString(36).slice(2,9)}
function pad(n){return String(n).padStart(2,'0')}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parse(s){var a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2])}
function addDays(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
function monday(d){return addDays(d,-((d.getDay()+6)%7))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function fmtShort(d){return d.getDate()+' de '+MONTHS[d.getMonth()].slice(0,3)}
function fmtDay(k){var d=parse(k);return DOW[(d.getDay()+6)%7]+', '+pad(d.getDate())+'/'+pad(d.getMonth()+1)}
function fill(t,b){return t.replace(/\{marca\}/g,b.name||'sua marca').replace(/\{produto\}/g,b.product||'seus produtos')}
function csv(v){return v.split(',').map(function(x){return x.trim()}).filter(Boolean)}
function statusLabel(k){for(var i=0;i<STATUS.length;i++)if(STATUS[i][0]===k)return STATUS[i][1];return k}
function funnelLabel(k){for(var i=0;i<FUNNEL.length;i++)if(FUNNEL[i][0]===k)return FUNNEL[i][1];return k}
var TODAY=new Date(),TODAY_ISO=iso(TODAY);

function classify(t){
  t=t.toLowerCase();
  if(/compr|promo|lança|lanc|preço|preco|desconto|kit|últimas|ultimas|oferta|cupom|frete|venda|novidade|coleção|colecao|disponível|disponivel|garanta|presente/.test(t))return 'vender';
  if(/bastidor|minha hist|criei|comecei|começ|erro|rotina|pergunta|caixinha|meu dia|por que eu|sonho|processo|embalando|aprendi|jornada|como é/.test(t))return 'conectar';
  return 'atrair';
}
function guessFormat(t){
  t=t.toLowerCase();
  if(/carrossel|passo a passo|dicas|lista|\d motivos|\d erros|mitos/.test(t))return 'Carrossel';
  if(/stories|story|enquete|caixinha/.test(t))return 'Stories';
  if(/foto|clique|ensaio/.test(t))return 'Foto';
  return 'Reels';
}

/* ---------- contas e dados ---------- */
var IDX=loadIndex();
function saveIdx(){saveIndex(IDX)}
function newQ(){return {ages:[],tones:[],comfort:[],goals:[],time:'',avoid:'',focus:'',deemph:'',diff:'',rules:'',extra:'',want:[],dont:[]}}
function newMoney(){return {goal:0,sales:[],fixed:[],products:[],mkt:{}}}
function defaultCards(){return [
 {id:'o-que',title:'O que vou vender',hint:'Em uma ou duas frases.',ph:'Ex.: bolos no pote para aniversário e presente',text:''},
 {id:'para-quem',title:'Para quem é',hint:'Quem compraria? Idade, o que gosta, onde está.',ph:'Ex.: meninas de 15 a 25 anos que gostam de peças delicadas',text:''},
 {id:'diferencial',title:'Por que escolher o meu',hint:'O que o seu tem que os outros não têm?',ph:'',text:''},
 {id:'primeiras',title:'Minhas primeiras vendas',hint:'Quem pode comprar primeiro? Escreva nomes e como vai chamar.',ph:'',text:''},
 {id:'preco',title:'Preço e custos',hint:'Calcule quanto cobrar e quanto sobra de lucro.',ph:'',text:'',link:'fin',linkText:'Abrir a calculadora de preço'},
 {id:'divulgar',title:'Como vou divulgar',hint:'Onde as pessoas vão te ver?',ph:'',text:'',link:'ideias',linkText:'Ver ideias de post'}]}
function newBrain(){return {idea:'',likes:[],skills:[],money:'',time:'',extra:'',saved:[]}}
function newData(f){
  return {
    mode:f.mode||'have',money:newMoney(),
    profile:{name:f.name,email:f.email,hue:f.hue,created:TODAY_ISO},
    brand:{name:f.brand,product:f.product,ig:'',igPersonal:'',audience:'',voice:'',pillars:[],platforms:['Instagram'],days:[],mix:{atrair:2,conectar:2,vender:1},q:newQ()},
    inspirations:[],ideas:[],posts:[],trends:[],goals:[],metrics:[],gallery:[],journey:{steps:[],tips:{},cards:defaultCards()},brain:newBrain(),dump:'',hint:true,
    tasks:[
      {id:uid(),text:'Responder o questionário da marca',note:'Fica em Perfil e leva uns 2 minutos.',done:false,state:'todo'}
    ]
  };
}
function migrate(d){
  var map={gravacao:'gravar',edicao:'gravar',editar:'gravar'};
  d.posts=(d.posts||[]).map(function(p){if(map[p.status])p.status=map[p.status];return p});
  d.inspirations=d.inspirations||[];d.trends=d.trends||[];d.ideas=d.ideas||[];d.tasks=d.tasks||[];
  d.brand.voice=d.brand.voice||'';d.brand.pillars=d.brand.pillars||[];d.brand.ig=d.brand.ig||'';d.brand.igPersonal=d.brand.igPersonal||'';d.profile.created=d.profile.created||TODAY_ISO;
  d.brand.q=Object.assign(newQ(),d.brand.q||{});
  (function(){var q=d.brand.q,lg=[q.focus&&('Destacar: '+q.focus),q.deemph&&('Não destacar: '+q.deemph),q.diff&&('Diferenciais: '+q.diff),q.rules&&('Regras: '+q.rules),q.avoid&&('Não quer fazer: '+q.avoid)].filter(Boolean);if(lg.length){q.extra=(q.extra?q.extra+'\n':'')+lg.join('\n');q.focus=q.deemph=q.diff=q.rules=q.avoid=''}})();
  d.gallery=d.gallery||[];
  d.mode=d.mode||'have';d.money=Object.assign(newMoney(),d.money||{});
  d.money.sales=d.money.sales||[];d.money.fixed=d.money.fixed||[];d.money.products=d.money.products||[];d.money.mkt=d.money.mkt||{};
  if(d.goals&&d.goals.length){d.goals.forEach(function(g){d.tasks.push({id:g.id||uid(),text:g.text||g.name||'Meta',note:'',state:g.state||(g.done?'done':'todo'),done:!!g.done,meta:true})});d.goals=[]}
  if(!d.journey)d.journey={};d.journey.steps=d.journey.steps||[];d.journey.tips=d.journey.tips||{};if(!d.journey.cards)d.journey.cards=defaultCards();d.dump=d.dump||'';
  d.brain=Object.assign(newBrain(),d.brain||{});
  d.tasks.forEach(function(t){if(!t.state)t.state=t.done?'done':'todo'});
  d.goals=(d.goals||[]).map(function(g){if(!g.state)g.state=g.done?'done':'todo';if(g.text===undefined){g.text=(g.name||'Meta')+(g.target?' ('+Number(g.current||0).toLocaleString('pt-BR')+' de '+Number(g.target).toLocaleString('pt-BR')+(g.unit?' '+g.unit:'')+')':'');g.done=g.target>0&&g.current>=g.target;g.state=g.done?'done':'todo'}return g});d.metrics=d.metrics||[];d.brand.days=d.brand.days||[];
  d.trends=d.trends.map(function(t){if(!t.kind)t.kind='Assunto';return t});
  d.tasks=d.tasks.map(function(t){if(!t.date)t.date=TODAY_ISO;if(t.note)t.note=t.note.replace('na aba Marca','em Perfil').replace('Fica na aba Marca','Fica em Perfil');return t});
  d.posts=d.posts.map(function(p){if(!p.plats){p.plats=/tiktok/i.test(p.platform||'')?['TikTok']:['Instagram']}return p});
  return d;
}
function loadData(id){try{var r=readBusiness(id);if(r)return migrate(r)}catch(e){}return null}
var S=null;
function save(){
  if(!S||!IDX.current)return true;
  var ok=true;
  ok=writeBusiness(IDX.current,S);
  IDX.accounts.forEach(function(a){if(a.id===IDX.current){a.name=S.profile.name;a.brand=S.brand.name}});
  saveIdx();
  return ok;
}
function applyHue(h){
  var p=PALETTES.filter(function(x){return x[1]===h})[0]||PALETTES[0];
  var r=document.documentElement.style;r.setProperty('--h',p[1]);r.setProperty('--l',p[2]+'%');
}
function openAccount(id){
  var d=loadData(id);if(!d)return false;
  S=d;IDX.current=id;saveIdx();applyHue(S.profile.hue);
  ui.view='inicio';ui.bizOpen=false;ui.brainRes=[];ui.week=0;ui.gen=[];ui.selR=null;ui.selE=null;ui.msg='';ui.modal=null;ui.light=null;
  return true;
}
function createAccount(f){
  var id=uid();
  writeBusiness(id,newData(f));
  IDX.accounts.push({id:id,name:f.name,brand:f.brand});
  if(!loadData(id)){S=newData(f);IDX.current=id;applyHue(f.hue);return}
  openAccount(id);
}

/* ---------- IA ---------- */
// Na etapa 1 fica null e o app usa os modelos prontos. Ver ai.js.
var SAMPLE=getAI();
async function exportBackup(){
  var name='Vitrine backup '+(S.brand.name||'conta').replace(/[^A-Za-z0-9À-ÿ ]/g,'').trim()+'.json';
  try{
    var blob=new Blob([JSON.stringify({vitrine:1,data:S})],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1000);
    ui.msg='Backup baixado. Guarde o arquivo: com ele você coloca seus dados em outro aparelho.';
  }catch(e){ui.msg='Não consegui baixar o arquivo agora.'}
  render();
}
function importBackup(file){
  var rd=new FileReader();
  rd.onload=function(){
    try{
      var o=JSON.parse(rd.result),d=o&&o.data?o.data:o;
      if(!d||!d.brand||!d.profile||!Array.isArray(d.posts))throw new Error('x');
      d=migrate(d);var id=uid();
      writeBusiness(id,d);
      IDX.accounts.push({id:id,name:d.profile.name,brand:d.brand.name});saveIdx();
      openAccount(id);ui.msg='Conta importada.';render();
    }catch(e){ui.msg='Esse arquivo não parece um backup da Vitrine.';render()}
  };
  rd.readAsText(file);
}
var MDB=null,MURL={},MREQ={};
function mdb(){return new Promise(function(res){if(MDB)return res(MDB);try{var r=indexedDB.open('vitrine-media',1);r.onupgradeneeded=function(){r.result.createObjectStore('f')};r.onsuccess=function(){MDB=r.result;res(MDB)};r.onerror=function(){res(null)};r.onblocked=function(){res(null)}}catch(e){res(null)}})}
function mput(id,blob){return mdb().then(function(db){return new Promise(function(res){if(!db)return res(false);try{var tx=db.transaction('f','readwrite');tx.objectStore('f').put(blob,id);tx.oncomplete=function(){res(true)};tx.onerror=tx.onabort=function(){res(false)}}catch(e){res(false)}})})}
function mget(id){return mdb().then(function(db){return new Promise(function(res){if(!db)return res(null);try{var r=db.transaction('f','readonly').objectStore('f').get(id);r.onsuccess=function(){res(r.result||null)};r.onerror=function(){res(null)}}catch(e){res(null)}})})}
function mdel(id){if(!id)return;if(MURL[id]){try{URL.revokeObjectURL(MURL[id])}catch(e){}delete MURL[id]}mdb().then(function(db){try{if(db)db.transaction('f','readwrite').objectStore('f').delete(id)}catch(e){}})}
function murl(id){return MURL[id]||''}
function dropPostMedia(p){(p.media||[]).forEach(function(m){mdel(m.id)})}
function ensureMedia(){
  if(!S)return;
  var ids=[];
  S.posts.forEach(function(p){(p.media||[]).forEach(function(m){ids.push(m.id)})});
  S.inspirations.forEach(function(i){if(i.media)ids.push(i.media)});
  (S.gallery||[]).forEach(function(g){ids.push(g.id)});
  S.money.products.forEach(function(p){if(p.photo)ids.push(p.photo)});
  if(S.brand.logo)ids.push(S.brand.logo);
  var miss=ids.filter(function(id){return !MURL[id]&&!MREQ[id]});
  if(!miss.length)return;
  miss.forEach(function(id){MREQ[id]=1});
  Promise.all(miss.map(function(id){return mget(id).then(function(b){if(b)MURL[id]=URL.createObjectURL(b)})})).then(function(){if(S&&!ui.modal&&!ui.busy)render()});
}
function shrink(blob,max){return new Promise(function(res){var url=URL.createObjectURL(blob),im=new Image();im.onload=function(){var sc=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*sc));c.height=Math.max(1,Math.round(im.naturalHeight*sc));c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(function(b){URL.revokeObjectURL(url);res(b)},'image/jpeg',0.8)};im.onerror=function(){URL.revokeObjectURL(url);res(null)};im.src=url})}
function gcMedia(){
  try{
    var keep={},ok=true;
    IDX.accounts.forEach(function(a){var d=loadData(a.id);if(!d){ok=false;return}d.posts.forEach(function(p){(p.media||[]).forEach(function(m){keep[m.id]=1})});d.inspirations.forEach(function(i){if(i.media)keep[i.media]=1});(d.gallery||[]).forEach(function(g){keep[g.id]=1});((d.money&&d.money.products)||[]).forEach(function(p){if(p.photo)keep[p.photo]=1});if(d.brand&&d.brand.logo)keep[d.brand.logo]=1});
    if(!ok)return;
    mdb().then(function(db){if(!db)return;var tx=db.transaction('f','readwrite'),st=tx.objectStore('f'),r=st.getAllKeys();r.onsuccess=function(){(r.result||[]).forEach(function(k){if(!keep[k])st.delete(k)})}});
  }catch(e){}
}
function prepImage(file){
  return new Promise(function(res){
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)){res(file);return}
    var url=URL.createObjectURL(file),im=new Image();
    im.onload=function(){
      var w=im.naturalWidth,h=im.naturalHeight,sc=Math.min(1,2000/Math.max(w,h));
      if(sc===1&&file.size<1500000){URL.revokeObjectURL(url);res(file);return}
      var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*sc));c.height=Math.max(1,Math.round(h*sc));
      var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
      c.toBlob(function(b){URL.revokeObjectURL(url);res(b||file)},'image/jpeg',0.9);
    };
    im.onerror=function(){URL.revokeObjectURL(url);res(file)};
    im.src=url;
  });
}
function capFromScript(t){
  var m=/^[ \t]*Legenda[^\n:]*:?[ \t]*\n?/im.exec(t||'');
  if(!m)return '';
  return t.slice(m.index+m[0].length).replace(/^[ \t]*Hashtags[^\n:]*:[ \t]*/im,'').trim();
}
function tplCaption(p){return (p.title||'')+'\n\n'+(p.idea||'')+'\n\nQuer ver mais? Me chama no direct.'}
async function fillCaption(p){
  if(p.caption&&p.caption.trim())return;
  var c=capFromScript(p.script);
  if(c&&c.split('\n').every(function(l){return !l.trim()||/:\s*$/.test(l.trim())}))c='';
  if(!c&&p.format!=='Stories'&&SAMPLE){
    try{var r=await SAMPLE(ctx()+'\n\n'+postInfo(p)+'\n\nRoteiro:\n---\n'+p.script+'\n---\n\nEscreva só a legenda desse post, pronta para colar: 2 a 4 linhas curtas com a voz da marca, uma chamada no final e 3 a 5 hashtags na última linha. Pode usar alguns emojis. Sem markdown. '+STYLE,{cache:false});c=r.text.trim()}catch(e){}
  }
  if(!c&&p.format!=='Stories')c=tplCaption(p);
  if(c){p.caption=c;ui.dtOpen=p.id}
}
function errMsg(e){
  var c=e&&e.code;
  if(c==='not_granted')return 'A IA não está liberada para a sua conta, então usei o modelo pronto.';
  if(c==='rate_limited')return 'Muitos pedidos seguidos para a IA. Tente de novo daqui a pouco. Enquanto isso usei o modelo pronto.';
  if(c==='cancelled')return '';
  return 'Não consegui falar com a IA agora, então usei o modelo pronto.';
}
function ctx(){
  var b=S.brand,q=b.q;
  var t='Marca: '+(b.name||'sem nome')+'\nO que vende: '+(b.product||'não informado')+'\nPlataformas: '+(b.platforms.join(', ')||'Instagram');
  var jc=S.journey.cards.filter(function(c){return c.text&&c.text.trim()});if(jc.length)t+='\nSobre o negócio (escrito por ela): '+jc.map(function(c){return c.title+': '+c.text.trim().slice(0,300)}).join(' | ');
  var cli=(q.ages.join(', ')+(b.audience?(q.ages.length?'. ':'')+b.audience:'')).trim();
  if(cli)t+='\nCliente: '+cli;
  t+='\nTom de voz: '+(b.voice||'natural, de conversa entre amigas');
  if(b.colors&&b.colors.filter(Boolean).length)t+='\nCores da marca: '+b.colors.filter(Boolean).join(', ');
  if(b.style)t+='\nEstilo visual da marca: '+b.style;
  if(b.pillars.length)t+='\nAssuntos da marca: '+b.pillars.join(', ');
  if(q.goals.length)t+='\nObjetivos agora: '+q.goals.join(', ');
  if(q.comfort.length)t+='\nSe sente à vontade com: '+q.comfort.join(', ')+' (priorize esses formatos e jeitos de gravar)';
  if(q.time)t+='\nTempo por semana para conteúdo: '+q.time+' (não proponha produções enormes se for pouco)';
  if(q.avoid)t+='\nNão quer fazer: '+q.avoid;
  if(q.want&&q.want.length)t+='\nQuer mais conteúdo sobre: '+q.want.join(', ');
  if(q.dont&&q.dont.length)t+='\nNÃO quer (evite nas ideias e nos roteiros): '+q.dont.join(', ');
  if(q.focus)t+='\nCarro-chefe e o que ela quer destacar: '+q.focus;
  if(q.deemph)t+='\nO que ela vende pouco ou não quer destacar (não proponha posts sobre isso): '+q.deemph;
  if(q.diff)t+='\nDiferenciais da marca: '+q.diff;
  if(q.rules)t+='\nRegras da marca (palavras, preços, políticas): '+q.rules;
  if(q.extra)t+='\nOutras instruções dela, que devem ser seguidas: '+q.extra;
  if(b.ig)t+='\nInstagram da marca: @'+b.ig+' (você não consegue abrir o perfil, só cite o @ se for preciso)';
  if(S.inspirations.length)t+='\nInspirações guardadas pela dona da marca:\n'+S.inspirations.slice(0,12).map(function(i){return '- '+i.kind+': '+(i.text||'imagem guardada')+(i.note&&i.note!==i.text?' ('+i.note+')':'')+(i.url?' '+i.url:'')}).join('\n');
  if(S.trends.length)t+='\nTendências, áudios e formatos em alta que ela anotou:\n'+S.trends.slice(0,10).map(function(i){return '- '+(i.kind||'Assunto')+': '+i.text}).join('\n');
  var topP=S.posts.filter(function(p){return p.views>0}).sort(function(a,b){return b.views-a.views}).slice(0,3);
  if(topP.length)t+='\nPosts dela que mais funcionaram: '+topP.map(function(p){return p.title+' ('+p.views+' visualizações)'}).join('; ');
  var mt=S.tasks.filter(function(x){return x.meta&&x.state!=='done'});if(mt.length)t+='\nMetas dela: '+mt.map(function(g){return g.text}).join('; ');
  return t;
}
function postInfo(p){return 'Post: '+p.title+'\nFormato: '+p.format+'\nObjetivo: '+funnelLabel(p.funnel)+'\nPilar: '+(p.pillar||'livre')+'\nPlataforma: '+(p.platform||'Instagram')+(p.idea?'\nIdeia: '+p.idea:'')+(p.audio?'\nÁudio sugerido: '+p.audio:'')+(p.notes?'\nAnotações: '+p.notes:'')}
function tplScript(p){return 'Tema: '+p.title+(p.idea?'\nIdeia: '+p.idea:'')+'\n\n'+(SCRIPTS[p.format]||SCRIPTS['Reels'])}
async function genScript(p){
  if(SAMPLE){
    try{
      var r=await SAMPLE(ctx()+'\n\n'+postInfo(p)+'\n\nEscreva o roteiro de '+(FORMAT_GUIDE[p.format]||FORMAT_GUIDE['Reels'])+' As falas devem soar como ela falando para a câmera, curtas, naturais e com um jeito próprio, nada de texto de comercial. Faça o começo ser inesperado e o ritmo ser rápido. Pense em algo simples de gravar e de editar, sem transições nem efeitos, com foco em mostrar bem o produto. '+EMOJI_RULE+' '+STYLE,{cache:false});
      return r.text.trim();
    }catch(e){ui.msg=errMsg(e)}
  }
  return tplScript(p);
}
async function refineScript(p,ask){
  if(!SAMPLE){ui.msg='Pedir mudanças no roteiro vai funcionar quando a IA for ligada. Por enquanto, edite o texto à mão.';return null}
  try{
    var r=await SAMPLE(ctx()+'\n\n'+postInfo(p)+'\n\nRoteiro atual:\n---\n'+p.script+'\n---\n\nPedido de mudança: '+ask+'\n\nDevolva o roteiro inteiro já com a mudança, no mesmo formato, só o texto do roteiro. '+EMOJI_RULE+' '+STYLE,{cache:false});
    return r.text.trim();
  }catch(e){ui.msg=errMsg(e)||'';return null}
}
function tplBrief(p){
  return 'Abra o CapCut ou o InShot e coloque os clipes na ordem do roteiro.\nCorte o começo de cada clipe para o início ser direto.\nSem transições: corte seco entre um clipe e outro.\nColoque a frase do começo como texto grande na tela.\nEscolha uma música baixinha ou use a sua voz limpa.\nEscolha como capa a cena em que o produto aparece melhor.\nExporte na vertical (9:16).';
}
async function genBrief(p){
  if(SAMPLE){
    try{
      var r=await SAMPLE(ctx()+'\n\n'+postInfo(p)+'\n\nRoteiro:\n---\n'+(p.script||'sem roteiro ainda')+'\n---\n\nEscreva um passo a passo bem simples de edição para alguém que nunca editou vídeo, usando um app gratuito como CapCut ou InShot. Foque em mostrar bem o produto, com poucos cortes, sem transições nem efeitos. Liste em no máximo 8 linhas: a ordem dos clipes, o texto na tela, a música ou áudio e a capa. Sem emojis. '+STYLE,{cache:false});
      return r.text.trim();
    }catch(e){ui.msg=errMsg(e)}
  }
  return tplBrief(p);
}
function usedTitles(){
  var u={};
  S.posts.concat(S.ideas).forEach(function(p){u[p.title]=1});
  ui.gen.forEach(function(g){if(g.title)u[g.title]=1});
  (ui.rejected||[]).forEach(function(t){u[t]=1});
  return u;
}
function fmts(){if(!ui.fmts)ui.fmts=['Reels','Carrossel','Foto'];return ui.fmts}
function okFmt(f){return fmts().indexOf(f)>=0?f:pick(fmts())}
function normIdea(it){
  var title=String(it.title||'').trim();
  var f=FUNNEL.map(function(x){return x[0]});
  return {id:uid(),title:title,idea:String(it.idea||'').trim(),audio:String(it.audio||'').trim(),
    format:okFmt(FORMATS.indexOf(it.format)>=0?it.format:guessFormat(title)),
    funnel:f.indexOf(it.funnel)>=0?it.funnel:classify(title),
    plats:defPlats(),pillar:S.brand.pillars.indexOf(it.pillar)>=0?it.pillar:(S.brand.pillars.length?pick(S.brand.pillars):'')};
}
function tplIdeas(fl){
  var used=usedTitles(),out=[],chosen={};
  fl.forEach(function(f){
    var t=shuffle(TPL.filter(function(x){return x[0]===f&&fmts().indexOf(x[1])>=0})).filter(function(x){var ti=fill(x[2],S.brand);return !used[ti]&&!chosen[ti]})[0];
    if(!t)return;
    var ti=fill(t[2],S.brand);chosen[ti]=1;
    out.push({id:uid(),title:ti,idea:fill(t[3],S.brand),format:t[1],funnel:t[0],plats:defPlats(),pillar:S.brand.pillars.length?pick(S.brand.pillars):''});
  });
  return out;
}
async function genIdeas(flOverride){
  var fl=flOverride;
  if(!fl){
    var mix=S.brand.mix;fl=[];
    FUNNEL.forEach(function(f){for(var i=0;i<(+mix[f[0]]||0);i++)fl.push(f[0])});
    while(fl.length<9)fl.push(pick(FUNNEL)[0]);
    fl=fl.slice(0,10);
  }
  var cnt={atrair:0,conectar:0,vender:0};fl.forEach(function(f){cnt[f]++});
  var out=[];
  if(SAMPLE){
    try{
      var avoid=Object.keys(usedTitles()).slice(-25).join('; ');
      var list=await SAMPLE.json(ctx()+'\n\nCrie '+fl.length+(fl.length>1?' ideias':' ideia')+' de posts para a próxima semana, bem específicas para esse nicho, que aproveitem as inspirações e tendências acima e que fujam do óbvio. Evite ideias batidas de marca, como 3 erros, mitos, antes e depois, adivinhe o preço e bastidores genéricos. Prefira ângulos específicos e inesperados: uma cena pequena, uma história real, um detalhe físico do produto, uma comparação inusitada, algo que só essa marca teria. Respeite o que ela disse que não quer destacar. Stories são rápidos e informais: enquete, caixinha de perguntas, bastidor do momento ou aviso. Nunca proponha sequência de stories contando uma história; histórias e narrativas ficam nos Reels. Ela não domina edição de vídeo, então nada que dependa de transições ou efeitos. Use somente estes formatos: '+fmts().join(', ')+'. Distribuição: '+cnt.atrair+' para atrair gente nova, '+cnt.conectar+' para criar conexão e '+cnt.vender+' para vender.'+(avoid?' Não repita nem se aproxime destas, que já foram usadas ou recusadas: '+avoid+'.':'')+(ui.genAsk?'\n\nPedido específico dela agora (priorize isto): '+ui.genAsk:'')+'\n\nResponda só com um array JSON de objetos neste formato: {"title":"título curto do post","format":"Reels, Carrossel, Stories ou Foto","funnel":"atrair, conectar ou vender","pillar":"um dos assuntos da marca ou vazio","idea":"1 ou 2 frases dizendo o que mostrar e por que funciona","audio":"tipo de áudio para usar, como conversa direta, som ambiente ou música calma, ou um dos áudios anotados nas tendências; não invente nome de música; vazio para foto e carrossel"}. '+STYLE,{cache:false});
      if(Array.isArray(list))list.forEach(function(it){if(it&&typeof it.title==='string'&&it.title.trim())out.push(normIdea(it))});
    }catch(e){ui.msg=errMsg(e)}
  }
  if(out.length<Math.min(3,fl.length))out=tplIdeas(fl);
  var taken={};ui.gen.forEach(function(g){if(g.day)taken[g.day]=1});
  var days=[];
  for(var i=0;i<45&&days.length<out.length;i++){var k=iso(addDays(TODAY,i+(TODAY.getHours()>=20?1:0)));if(!postsOn(k).length&&!taken[k]&&okDay(k))days.push(k)}
  out.forEach(function(it,n){it.day=days[n]||autoDay(it.funnel)});
  return out;
}

/* ---------- posts e agenda ---------- */
function postsOn(d){return S.posts.filter(function(p){return p.date===d})}
function autoDay2(funnel,strict){
  var start=TODAY.getHours()>=20?1:0,best=null,bestN=99;
  for(var i=start;i<start+28;i++){
    var k=iso(addDays(TODAY,i)),ps=postsOn(k);
    if(strict&&!okDay(k))continue;
    if(ps.length===0&&!(i>start&&postsOn(iso(addDays(TODAY,i-1))).some(function(p){return p.funnel===funnel})))return k;
    if(ps.length<bestN){bestN=ps.length;best=k}
  }
  return best;
}
function autoDay(funnel){return autoDay2(funnel,true)||autoDay2(funnel,false)||TODAY_ISO}
function addPost(o){
  var p={id:uid(),title:o.title,idea:o.idea||'',date:o.date,format:o.format,pillar:o.pillar||'',funnel:o.funnel,plats:o.plats||defPlats(),platform:(o.plats||defPlats()).join(' e '),audio:o.audio||'',status:o.status||'ideia',script:o.script||'',prev:'',notes:'',brief:'',check:{}};
  S.posts.push(p);return p;
}
function weekStart(){return addDays(monday(TODAY),ui.week*7)}
function weekPosts(){var a=iso(weekStart()),b=iso(addDays(weekStart(),6));return S.posts.filter(function(p){return p.date>=a&&p.date<=b})}
function goal(){var m=S.brand.mix;return (+m.atrair||0)+(+m.conectar||0)+(+m.vender||0)}
function byDate(a,b){return a.date<b.date?-1:a.date>b.date?1:0}

var ui={learn:null,galTab:'fotos',cardHelp:{},finTab:'resumo',term:null,signMode:'have',pop:null,lastVk:'',calc:null,bizOpen:false,jOpen:null,brainRes:[],planOpen:false,galSel:[],galSug:[],undo:null,openTask:null,addTaskDay:null,focusTask:false,pend:{},filt:'todos',ptab:'marca',tkind:'Áudio',tdraft:'',gkind:'money',chkOpen:null,view:'inicio',week:0,month:new Date(TODAY.getFullYear(),TODAY.getMonth(),1),modal:null,gen:[],busy:null,msg:'',selR:null,selE:null,signHue:335,guest:false,light:null,rejected:[],genAsk:''};

/* ---------- telas ---------- */
function btnBusy(key,label,busyLabel){return (ui.busy===key?busyLabel:label)}
function dis(){return ui.busy?' disabled':''}
var MARK='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 21.5V10a8 8 0 0 1 16 0v11.5z" fill="var(--accent)"/><path d="M7.5 16.5h9" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="11.5" r="2.1" fill="#fff"/></svg>';
function logoHTML(big){return '<div class="logo'+(big?' big':'')+'"><span class="mark">'+MARK+'</span><span>vitrine</span></div>'}
function parseNum(s){s=String(s==null?'':s).replace(/[^0-9.,]/g,'').replace(/\./g,'').replace(',','.');var n=parseFloat(s);return isFinite(n)?n:0}
function fmtN(n,money){return (money?'R$ ':'')+Number(n).toLocaleString('pt-BR',{maximumFractionDigits:2})}
function pd(x,small){return '<span class="pd '+PCLS[x]+(small?' s':'')+'" title="'+x+'">'+(x==='TikTok'?'TT':'IG')+'</span>'}
function pdots(plats){return (plats&&plats.length)?'<span class="pds">'+plats.map(function(x){return pd(x,true)}).join('')+'</span>':''}
function platShort(p){return (p.plats||[]).join(' + ')}
function defPlats(){var o=[];(S.brand.platforms||[]).forEach(function(x){PLATS.forEach(function(y){if(String(x).toLowerCase()===y.toLowerCase()&&o.indexOf(y)<0)o.push(y)})});return o.length?o:['Instagram']}
function okDay(k){var ds=S.brand.days||[];if(!ds.length)return true;return ds.indexOf((parse(k).getDay()+6)%7)>=0}
var COL={inicio:'var(--accent)',fin:'#14A37F',jornada:'#0FA3B1',brain:'#3F7BE8',mkt:'#8A5CF6',ideias:'#8A5CF6',posts:'#E0487F',calendario:'#1A9BC7',galeria:'#EC5A86',inspo:'#22A06B',perfil:'var(--accent)'};
function secColor(){return COL[ui.view]||'var(--accent)'}
function topbar(){
  var nav=[['inicio','Início'],['fin','Finanças']].concat(S.mode==='start'?[['jornada','Jornada'],['brain','Brainstorm']]:[['jornada','Meu negócio']]),mk=[['ideias','Ideias'],['posts','Posts'],['calendario','Calendário'],['galeria','Galeria'],['inspo','Inspo']],inMk=MKS.indexOf(ui.view)>=0;
  function btn(t){return '<button class="tab" style="--tc:'+COL[t[0]]+'" data-act="go" data-view="'+t[0]+'"'+(ui.view===t[0]?' aria-current="page"':'')+'>'+t[1]+'</button>'}
  var ini=(S.brand.name||S.profile.name||'?').trim().charAt(0).toUpperCase();
  var biz='<div class="biz"><button class="bizbtn" data-act="bizmenu" aria-expanded="'+ui.bizOpen+'"><span class="av'+(S.brand.logo&&murl(S.brand.logo)?' hasimg':'')+'">'+(S.brand.logo&&murl(S.brand.logo)?'<img src="'+esc(murl(S.brand.logo))+'" alt="">':esc(ini))+'</span><span class="bn"><b>'+esc(S.brand.name||'Meu negócio')+'</b><small>Meus negócios</small></span><span class="chev" aria-hidden="true">▾</span></button>';
  if(ui.bizOpen){
    biz+='<div class="bizmenu">'+bizList().map(function(a){return '<button class="bi'+(a.id===IDX.current?' cur':'')+'" data-act="switch" data-id="'+a.id+'">'+esc(a.brand||'Meu negócio')+(a.id===IDX.current?'<span>✓</span>':'')+'</button>'}).join('')+
      '<form data-form="newbiz" class="nbz"><input type="text" id="nb-name" placeholder="Nome do novo negócio" aria-label="Nome do novo negócio" maxlength="60"><button class="btn sm" data-mode="new">Criar</button><button type="submit" class="btn ghost sm" data-mode="brain">Estou começando</button></form></div>';
  }
  biz+='</div>';
  var me='<button class="mebtn" data-act="go" data-view="perfil"'+(ui.view==='perfil'?' aria-current="page"':'')+' aria-label="Perfil e conta"><span class="av sm">'+esc((S.profile.name||'?').trim().charAt(0).toUpperCase())+'</span><span>Perfil</span></button>';
  return '<header class="top"><div class="tbar">'+logoHTML()+'<nav class="tnav" aria-label="Seções">'+nav.map(btn).join('')+'<button class="tab" style="--tc:'+COL.mkt+'" data-act="go" data-view="ideias"'+(inMk?' aria-current="page"':'')+'>Marketing</button></nav><div class="tright">'+biz+me+'</div></div>'+
    (inMk?'<nav class="subnav" aria-label="Marketing">'+mk.map(btn).join('')+'</nav>':'')+'</header>';
}
function noticeHTML(){return ui.msg?'<div class="notice"><span>'+esc(ui.msg)+'</span><span class="row">'+(ui.undo?'<button class="btn sm" data-act="undodel">Desfazer</button>':'')+'<button class="btn ghost sm" data-act="hidemsg">Fechar</button></span></div>':''}
function softDelete(msg,fn){ui.undo=fn;ui.msg=msg}
function delFrom(arr,id,label){var ix=arr.findIndex(function(x){return x.id===id});if(ix<0)return;var it=arr.splice(ix,1)[0];save();softDelete(label,function(){arr.splice(Math.min(ix,arr.length),0,it);save()});render()}
function stageSteps(id){return S.journey.steps.filter(function(x){return x.stage===id})}
function createBiz(brand,product,mode){
  save();
  createAccount({name:S.profile.name,email:S.profile.email,hue:S.profile.hue,brand:brand||'Novo negócio',product:product||'',mode:mode||'have'});
}
function bizList(){return IDX.accounts.filter(function(a){return S&&a.name===S.profile.name})}
function stBtn(kind,id,st){
  var svg=st==='done'?'<circle cx="11" cy="11" r="10" fill="var(--accent)"/><path d="M6.500 11.500l3 3 6-6.500" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>':st==='doing'?'<circle cx="11" cy="11" r="9" fill="none" stroke="var(--accent)" stroke-width="2"/><path d="M11 2a9 9 0 0 0 0 18z" fill="var(--accent)"/>':'<circle cx="11" cy="11" r="9" fill="none" stroke="var(--accent)" stroke-width="2"/>';
  return '<button type="button" class="stbtn'+(ui.pop===id?' pop':'')+'" data-act="cycle" data-kind="'+kind+'" data-id="'+id+'" aria-label="'+STL[st]+'. Clique para mudar" title="'+STL[st]+'"><svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true">'+svg+'</svg></button>';
}
function listRow(kind,it){
  var st=it.state||'todo';
  return '<li class="st-'+st+'">'+stBtn(kind,it.id,st)+'<button type="button" class="ttxt" data-act="'+(kind==='task'?'tnote':'noop')+'" data-id="'+it.id+'">'+esc(it.text)+'</button>'+(st==='doing'?'<em class="stl">em andamento</em>':'')+(kind==='task'?'<button type="button" class="star'+(it.meta?' on':'')+'" data-act="star" data-id="'+it.id+'" aria-pressed="'+!!it.meta+'" aria-label="Marcar como meta" title="Meta">★</button>':'')+'<button class="x" data-act="'+(kind==='task'?'deltask':kind==='step'?'delstep':'delgoal')+'" data-id="'+it.id+'" aria-label="Apagar">×</button></li>'+
    (kind==='task'&&ui.openTask===it.id?'<li class="notel"><textarea class="tnote" data-tasknote="'+it.id+'" aria-label="Detalhes" placeholder="Observações, links, o que falta...">'+esc(it.note||'')+'</textarea></li>':'');
}
function todoHTML(){
  var list=S.tasks.slice().sort(function(a,b){return (b.meta?1:0)-(a.meta?1:0)});
  var open=S.tasks.filter(function(t){return t.state!=='done'}).length;
  return '<section class="todobox"><div class="row" style="justify-content:space-between"><h2>To-do list</h2><span class="muted">'+open+(open===1?' aberta':' abertas')+'</span></div><ul class="goals">'+(list.length?list.map(function(t){return listRow('task',t)}).join(''):'<li class="muted">Nada por enquanto.</li>')+'</ul><form class="form-row" data-form="task"><input type="text" id="new-task" placeholder="Adicionar à to-do list" aria-label="Nova tarefa" maxlength="120"><button class="btn ghost sm">Adicionar</button></form><p class="hintl">Toque no círculo para mudar: não comecei, em andamento, feito. A estrela marca o que é meta.</p></section>';
}
function homeSummary(){
  var m=ym(TODAY_ISO),sold=sumV(monthSales(m)),goal=+S.money.goal||0,pct=goal?Math.min(100,Math.round(sold*100/goal)):0;
  var wp=weekPosts().length,pg=(+S.brand.mix.atrair||0)+(+S.brand.mix.conectar||0)+(+S.brand.mix.vender||0);
  return '<section class="todobox"><div class="row" style="justify-content:space-between"><h2>Este mês</h2><button class="btn ghost sm" data-act="go" data-view="fin">Abrir Finanças</button></div>'+
    '<div class="sumline"><span>Vendido em '+MONTHS[new Date().getMonth()]+'</span><b data-count="'+sold+'" data-fmt="brl">'+brl(sold)+'</b></div>'+
    (goal?'<div class="bar"><i style="width:'+pct+'%"></i></div><p class="hintl">'+pct+'% da meta de '+brl(goal)+'</p>':'<p class="hintl">Defina uma meta de vendas em Finanças para acompanhar aqui.</p>')+
    '<div class="sumline" style="margin-top:14px"><span>Posts planejados na semana</span><b>'+wp+(pg?' de '+pg:'')+'</b></div></section>';
}
function chip(p){
  var nm=(p.media||[]).length,swap=false,dn=p.status==='postado';
  return '<div class="chipw'+(dn?' done':'')+'" draggable="true" data-pid="'+p.id+'"><button type="button" class="chk" data-act="postdone" data-id="'+p.id+'" aria-pressed="'+dn+'" aria-label="'+(dn?'Desmarcar como postado':'Marcar como postado')+'">'+(dn?'✓':'')+'</button><button class="chip f-'+esc(p.funnel)+'" data-act="edit" data-id="'+p.id+'"><span class="chip-t">'+esc(p.title)+'</span><span class="chip-s">'+esc(p.format)+' · '+esc(statusLabel(p.status))+'</span></button>'+
    '<button class="chipx" data-act="'+(swap?'swap':'delpost')+'" data-id="'+p.id+'" aria-label="'+(swap?'Não gostei, trocar por outra ideia':'Apagar post')+'" title="'+(swap?'Não gostei, trocar por outra':'Apagar post')+'">×</button></div>';
}
function head(title,sub,actions){
  return '<div class="head"><div><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+(actions?'<div class="row">'+actions+'</div>':'')+'</div>';
}
function chalIdx(){var wn=Math.floor(weekStart().getTime()/604800000);return ((wn%CHALS.length)+CHALS.length)%CHALS.length}
function recapHTML(){
  var wp=weekPosts().filter(function(p){return p.status==='postado'}),ws=iso(weekStart()),we=iso(addDays(weekStart(),6));
  var sold=sumV(S.money.sales.filter(function(x){return x.date>=ws&&x.date<=we}));
  var h='<section class="recap"><div class="row" style="justify-content:space-between"><h2>Resumo da semana</h2><span class="muted">'+fmtShort(weekStart())+' a '+fmtShort(addDays(weekStart(),6))+'</span></div>';
  if(!wp.length)h+='<p class="muted">Quando você marcar posts como feitos, eles aparecem aqui. Aí é só colocar quantas pessoas viram e eu te digo o que funcionou.</p>';
  else h+='<p class="muted">Quantas visualizações teve cada post? Pode ser aproximado.</p><ul class="rlist">'+wp.map(function(p){return '<li><span>'+esc(p.title)+'<small>'+esc(p.format)+'</small></span><input type="text" inputmode="numeric" id="v-'+p.id+'" data-views="'+p.id+'" value="'+(p.views||'')+'" placeholder="0" aria-label="Visualizações de '+esc(p.title)+'"></li>'}).join('')+'</ul><div class="row"><span class="muted">Vendido na semana: <b>'+brl(sold)+'</b></span><button class="btn" data-act="recap"'+dis()+'>'+btnBusy('recap','Ver o resumo','Pensando...')+'</button></div>';
  if(ui.recap&&wp.length)h+='<div class="recaptxt">'+esc(ui.recap).replace(/\n/g,'<br>')+'</div><div class="row"><button class="btn ghost sm" data-act="recapgen">Gerar ideias com base nisso</button></div>';
  return h+'</section>';
}
function recapFallback(wp,sold){
  var top=wp.slice().sort(function(a,b){return (b.views||0)-(a.views||0)})[0],tot=wp.length;
  var t='Você postou '+tot+(tot===1?' vez':' vezes')+' nessa semana.';
  if(top&&top.views)t+=' O que mais chamou atenção foi "'+top.title+'" ('+top.format+'), com '+top.views+' visualizações.';
  if(sold)t+=' Você vendeu '+brl(sold)+'.';
  t+='\nPara a próxima semana, repita o formato do que mais funcionou e teste mais um tipo diferente para comparar.';
  return t;
}
function homeMore(){
  var ix=chalIdx(),ch=CHALS[ix];
  var nxt=S.posts.filter(function(p){return p.status!=='postado'&&p.date>=TODAY_ISO}).sort(byDate).slice(0,4);
  var ins=S.inspirations.filter(function(i){return i.media||i.img}).slice(0,4);
  var c1='<section class="hm hm-chal"><small>Desafio da semana</small><h3>'+esc(ch[0])+'</h3><p>'+esc(ch[3])+'</p><button class="btn" data-act="chal" data-n="'+ix+'">Aceitar desafio</button></section>';
  var c2='<section class="hm"><h3>Próximos passos</h3>'+(nxt.length?'<ul class="hmlist">'+nxt.map(function(p){return '<li><button type="button" data-act="edit" data-id="'+p.id+'"><b>'+esc(p.title)+'</b><span>'+fmtDay(p.date)+' · '+esc(p.format)+' · '+esc(statusLabel(p.status))+'</span></button></li>'}).join('')+'</ul>':'<p class="muted">Nenhum post pela frente.</p><button class="btn ghost sm" data-act="go" data-view="ideias">Ver ideias</button>')+'</section>';
  var c3='<section class="hm"><h3>Sua inspiração</h3>'+(ins.length?'<div class="hmth">'+ins.map(inspThumb).join('')+'</div><button class="btn ghost sm" data-act="go" data-view="inspo">Abrir Inspo</button>':'<p class="muted">Guarde fotos e perfis que você admira para a IA criar ideias com a sua cara.</p><button class="btn ghost sm" data-act="go" data-view="inspo">Ir para Inspo</button>')+'</section>';
  return '<div class="homemore">'+c1+c2+c3+'</div>'+recapHTML();
}
function vInicio(){
  var ws=weekStart(),we=addDays(ws,6);
  var first=(S.profile.name||'').trim().split(/\s+/)[0];
  var title=ui.week===0?'<span class="hello">Oiê, '+esc(first)+'!</span>':ui.week>0?'Semana que vem':'Semana passada';
  var rng=fmtShort(ws)+' a '+fmtShort(we),sub=rng;
  if(ui.week===0){var np=postsOn(TODAY_ISO).length;sub='Hoje: '+(np?np+(np===1?' post':' posts'):'nenhum post')+' · '+rng}
  var h=head(title,sub,
    '<button class="btn ghost sm" data-act="wk" data-d="-1" aria-label="Semana anterior">←</button><button class="btn ghost sm" data-act="wk" data-d="0">Hoje</button><button class="btn ghost sm" data-act="wk" data-d="1" aria-label="Próxima semana">→</button>'+
    '<button class="btn ghost" data-act="surprise"'+dis()+'>'+btnBusy('surprise','Surpreenda-me','Montando...')+'</button><button class="btn" data-act="newpost" data-date="'+(ui.week===0?TODAY_ISO:iso(ws))+'">Novo post</button>');
  h+=noticeHTML();
  if(S.hint){h+='<div class="banner"><span>Conte mais sobre o seu negócio para as ideias ficarem com a sua cara.</span><span class="row"><button class="btn sm" data-act="go" data-view="jornada">'+(S.mode==='have'?'Abrir Meu negócio':'Abrir Jornada')+'</button><button class="btn ghost sm" data-act="dismiss">Depois</button></span></div>'}
  h+='<div class="week">';
  for(var i=0;i<7;i++){
    var d=addDays(ws,i),k=iso(d),ps=postsOn(k),pn=ui.pend[k]||0,ld='';
    for(var j=0;j<pn;j++)ld+='<div class="chip loadchip">Pensando em outra...</div>';
    h+='<div class="day'+(k===TODAY_ISO?' today':'')+'" data-day="'+k+'"><div class="day-h"><b>'+DOW[i]+'</b><span>'+d.getDate()+'/'+pad(d.getMonth()+1)+'</span></div>'+ps.map(chip).join('')+ld+'<button class="add" data-act="newpost" data-date="'+k+'" aria-label="Adicionar post em '+DOW[i]+'">+ post</button></div>';
  }
  h+='</div>';
  h+='<section class="tray"><div class="row" style="justify-content:space-between"><b>Ideias guardadas ('+S.ideas.length+')</b><span class="muted">Arraste uma ideia para um dia, ou um post para cá para guardar</span></div><div class="ichips">'+(S.ideas.length?'':'<span class="muted">Nada guardado ainda.</span>')+S.ideas.map(function(i){return '<span class="ichip f-'+i.funnel+'" draggable="true" data-iid="'+i.id+'">'+esc(i.title)+'</span>'}).join('')+'</div></section>';
  h+='<div class="homebelow">'+todoHTML()+homeSummary()+'</div>'+homeMore();
  return h;
}
function ideaCard(i,btns,attr,corner){
  if(i.loading)return '<article class="ic loading t-'+i.funnel+'"><div class="ihead"><span class="muted">Pensando...</span></div></article>';
  var open=!i.id||ui.ideaOpen===i.id,pl=i.plats||defPlats();
  var tg=(attr===null||attr===undefined)?'':'<span class="pbs">'+PLATS.map(function(x){var on=pl.indexOf(x)>=0;return '<button type="button" class="pt'+(on?' on':'')+'" data-act="idplat" '+attr+' data-val="'+x+'" aria-pressed="'+on+'" aria-label="Postar no '+x+'">'+x+'</button>'}).join('')+'</span>';
  var th=(i.files&&i.files.length)?'<div class="sthumbs">'+i.files.slice(0,4).map(function(f){var g=S.gallery.filter(function(x){return x.id===f})[0],u=g?murl(g.id):'';return u?(g.type==='video'?'<video src="'+esc(u)+'#t=0.4" preload="metadata" muted playsinline></video>':'<img src="'+esc(u)+'" alt="">'):''}).join('')+'</div>':'';
  var head='<span class="chips"><span class="bub b-'+i.funnel+'">'+funnelLabel(i.funnel)+'</span><span class="bub">'+esc(i.format)+'</span></span><h3>'+esc(i.title)+'</h3>'+(open?'':'<span class="more">ver mais +</span>');
  var top=i.id?'<button type="button" class="ihead" data-act="ideaopen" data-iid="'+i.id+'" aria-expanded="'+!!open+'">'+head+'</button>':'<div class="ihead">'+head+'</div>';
  var fp=(attr===null||attr===undefined)?'':'<div class="fmtsel"><span class="muted">Formato</span>'+FORMATS.map(function(x){return '<button type="button" class="pill sm" data-act="idfmt" '+attr+' data-val="'+x+'" aria-pressed="'+(i.format===x)+'">'+x+'</button>'}).join('')+'</div>';
  var body=open?'<div class="ibody">'+(i.idea?'<p>'+esc(i.idea)+'</p>':'')+(i.pillar?'<div class="meta">Assunto: '+esc(i.pillar)+'</div>':'')+(i.audio?'<div class="meta">Áudio: '+esc(i.audio)+'</div>':'')+(i.day?'<div class="meta">Sugerido para '+fmtDay(i.day)+'</div>':'')+th+fp+tg+'<div class="row">'+btns+'</div></div>':'';
  return '<article class="ic t-'+i.funnel+(open&&i.id?' open':'')+'">'+top+(corner||'')+body+'</article>';
}
function vIdeias(){
  var h=head('Ideias','')+noticeHTML()+'<div class="topgrid"><section class="panel askp"><form class="form-row" data-form="genask"><input type="text" id="g-ask" value="'+esc(ui.genAsk)+'" placeholder="Quer algo específico? Ex.: ideias para o lançamento de uma peça nova" aria-label="Pedido específico para as ideias" maxlength="200"><button class="btn"'+dis()+'>'+btnBusy('gen','Gerar ideias','Pensando...')+'</button></form>'+(SAMPLE?'':'<p class="muted" style="margin-top:8px">Por enquanto as ideias vêm de modelos prontos. A IA entra na próxima fase.</p>')+
    '<form class="form-row" data-form="idea" style="margin-top:10px"><input type="text" id="new-idea" placeholder="Já tenho uma ideia: mostrar como eu embalo cada pedido" aria-label="Nova ideia" maxlength="140"><button class="btn ghost" data-mode="save"'+dis()+'>Guardar</button><button class="btn ghost" type="submit" data-mode="agenda"'+dis()+'>Na agenda</button></form></section>'+
    '<section class="dump mini note"><label for="dump"><b>Meu caderninho</b></label><p>Uma frase, um áudio que você viu, uma ideia pela metade. Joga aqui que eu viro post.</p><textarea id="dump" data-dump="1" placeholder="Ex.: queria mostrar o brinco que a Ana usou na formatura">'+esc(S.dump||'')+'</textarea><div class="row"><button class="btn ghost sm" data-act="dumpgo"'+dis()+'>Virar ideias</button><span class="muted">Salva sozinho</span></div></section></div>';
  h=h.replace('</form></section><section class="dump mini','</form><div class="fmtrow"><span class="muted">Formatos que eu quero</span>'+FORMATS.map(function(x){return '<button type="button" class="pill sm" data-act="fmt" data-val="'+x+'" aria-pressed="'+(fmts().indexOf(x)>=0)+'">'+x+'</button>'}).join('')+'</div></section><section class="dump mini');
  if(ui.gen.length){
    h+='<section><div class="cards cmp">'+ui.gen.map(function(i,n){
      return ideaCard(i,'<button class="btn sm" data-act="likegen" data-i="'+n+'"'+dis()+'>'+btnBusy('like'+n,'Criar roteiro','Criando...')+'</button><button class="btn ghost sm" data-act="agendagen" data-i="'+n+'"'+dis()+'>Na agenda</button><button class="btn ghost sm" data-act="savegen" data-i="'+n+'"'+dis()+'>Guardar</button>','data-i="'+n+'"','<button class="x" data-act="dropgen" data-i="'+n+'" aria-label="Não quero essa, trocar por outra">×</button>');
    }).join('')+'</div></section>';
  } else if(ui.busy!=='gen'){
    h+='<div class="empty-state" style="margin-top:16px">Clique em Gerar ideias.</div>';
  }
  h+='<section class="section"><h2>Guardadas ('+S.ideas.length+')</h2>';
  if(S.ideas.length){
    h+='<div class="cards cmp">'+S.ideas.map(function(i){return ideaCard(i,'<button class="btn sm" data-act="likebank" data-id="'+i.id+'"'+dis()+'>'+btnBusy('bank'+i.id,'Criar roteiro','Criando...')+'</button><button class="btn ghost sm" data-act="bankagenda" data-id="'+i.id+'">Na agenda</button><button class="btn ghost sm" data-act="delbank" data-id="'+i.id+'">Apagar</button>','data-id="'+i.id+'"')}).join('')+'</div>';
  } else h+='<p class="empty">Nada guardado ainda.</p>';
  return h+'</section>';
}
function scriptState(p){return !p.script?'sem roteiro':p.status==='roteiro'?'rascunho':'roteiro pronto'}
function mediaTile(m,i,n,pid){
  var u=murl(m.id);
  return '<div class="mt">'+(u?'<button type="button" class="mv" data-act="mview" data-id="'+pid+'" data-i="'+i+'" aria-label="Ver maior">'+(m.type==='video'?'<video src="'+esc(u)+'#t=0.4" preload="metadata" muted playsinline></video>':'<img src="'+esc(u)+'" alt="'+esc(m.name)+'">')+'</button>':'<span class="muted" style="padding:8px;font-size:12px;display:block">carregando...</span>')+
    (m.type==='video'?'<span class="play">vídeo</span>':'')+'<span class="num">'+(i+1)+'</span><div class="mtb">'+
    (i>0?'<button type="button" data-act="mmove" data-id="'+pid+'" data-i="'+i+'" data-d="-1" aria-label="Mover para antes">←</button>':'')+
    (i<n-1?'<button type="button" data-act="mmove" data-id="'+pid+'" data-i="'+i+'" data-d="1" aria-label="Mover para depois">→</button>':'')+
    '<button type="button" data-act="mdel" data-id="'+pid+'" data-i="'+i+'" aria-label="Remover arquivo">×</button></div></div>';
}
function vPosts(){
  var all=S.posts.slice().sort(byDate);
  var h=head('Posts','','<button class="btn" data-act="newpost" data-date="'+TODAY_ISO+'">Novo post</button>')+noticeHTML();
  if(!all.length)return h+'<div class="empty-state">Nenhum post ainda. Escolha uma ideia em Ideias ou monte a semana no Início.</div>';
  var wp0=weekPosts();
  h+='<div class="mixline">'+FUNNEL.map(function(f){var n=wp0.filter(function(p){return p.funnel===f[0]}).length,g=+S.brand.mix[f[0]]||0;return '<span><i class="fdot f-'+f[0]+'"></i>'+f[1]+' '+n+'/'+g+'</span>'}).join('')+'<details class="dt why2"><summary>Por que três tipos?</summary><p>Pense na sua conta como uma vitrine de loja. Primeiro você chama a atenção de quem passa (atrair), depois faz a pessoa se sentir perto de você (conectar) e só então ela compra (vender). Se só vende, cansa. Se só atrai, ninguém compra. Você muda o mix em Perfil.</p></details></div>';
  if(['todos','fazer','postado'].indexOf(ui.filt)<0)ui.filt='todos';
  var nIdeas=all.filter(function(p){return p.status==='ideia'&&!(p.media&&p.media.length)}).length;
  var fl=[['todos','Todos'],['fazer','A fazer'],['postado','Postados']];
  h+='<div class="row" style="margin-bottom:14px"><div class="pills">'+fl.map(function(f){var n=f[0]==='todos'?all.length:f[0]==='postado'?all.filter(function(p){return p.status==='postado'}).length:all.filter(function(p){return p.status!=='postado'}).length;return '<button type="button" class="pill" data-act="filt" data-val="'+f[0]+'" aria-pressed="'+(ui.filt===f[0])+'">'+f[1]+' '+n+'</button>'}).join('')+'</div>'+(nIdeas?'<button class="btn ghost sm" data-act="delideas" style="margin-left:auto">Apagar as '+nIdeas+' ideias sem roteiro</button>':'')+'</div>';
  var list=ui.filt==='todos'?all:ui.filt==='postado'?all.filter(function(p){return p.status==='postado'}):all.filter(function(p){return p.status!=='postado'});
  if(!list.length)return h+'<div class="empty-state">Nada por aqui.</div>';
  var sel=list.filter(function(p){return p.id===ui.selR})[0]||list[0];ui.selR=sel.id;
  var med=sel.media||[],nm=med.length,nx=NEXTST[sel.status];
  h+='<div class="split pstrip"><div class="plist" role="list">'+list.map(function(p){return '<div class="pitemw"><button class="pitem" data-act="selscript" data-id="'+p.id+'" aria-current="'+(p.id===sel.id)+'"><b>'+esc(p.title)+'</b><span>'+fmtDay(p.date)+' · '+esc(p.format)+' · '+esc(statusLabel(p.status))+'</span></button><button class="pdel" data-act="delpost" data-id="'+p.id+'" aria-label="Apagar post" title="Apagar post">×</button></div>'}).join('')+'</div>';
  h+='<div class="editor"><div class="row" style="justify-content:space-between;align-items:flex-start"><div style="min-width:0"><div class="meta"><span class="fdot f-'+sel.funnel+'" title="'+funnelLabel(sel.funnel)+'"></span><span>'+esc(sel.format)+'</span><span>· '+fmtDay(sel.date)+'</span></div><h2 style="margin-top:6px">'+esc(sel.title)+'</h2>'+(sel.idea?'<p class="muted" style="margin-top:4px">'+esc(sel.idea)+'</p>':'')+(sel.audio?'<p class="muted" style="margin-top:2px">Áudio: '+esc(sel.audio)+'</p>':'')+'</div>'+
    '<div class="row"><button class="btn ghost sm" data-act="edit" data-id="'+sel.id+'">Mudar dia</button><button class="btn danger sm" data-act="delpost" data-id="'+sel.id+'">Apagar</button></div></div>'+
    '<div class="row"><span class="tag" style="background:var(--soft)">'+esc(statusLabel(sel.status))+'</span>'+(nx?'<button class="btn sm" data-act="setst" data-id="'+sel.id+'" data-val="'+nx[0]+'">'+nx[1]+'</button>':'')+(sel.status!=='ideia'?'<button class="btn ghost sm" data-act="stback" data-id="'+sel.id+'">Voltar uma etapa</button>':'')+
    '<span class="pbs">'+PLATS.map(function(x){var on=(sel.plats||[]).indexOf(x)>=0;return '<button type="button" class="pt'+(on?' on':'')+'" data-act="togplat" data-id="'+sel.id+'" data-val="'+x+'" aria-pressed="'+on+'">'+x+'</button>'}).join('')+'</span></div>';
  h+='<div class="fmtsel"><span class="muted">Formato</span>'+FORMATS.map(function(x){return '<button type="button" class="pill sm" data-act="setfmt" data-id="'+sel.id+'" data-val="'+x+'" aria-pressed="'+(sel.format===x)+'">'+x+'</button>'}).join('')+'</div>';
  if(!sel.script){
    h+='<div><button class="btn" data-act="mkscript" data-id="'+sel.id+'"'+dis()+'>'+btnBusy('script'+sel.id,'Criar roteiro','Criando roteiro...')+'</button></div>';
  } else {
    h+='<div class="field"><label for="r-script">Roteiro</label><textarea class="big" id="r-script" data-id="'+sel.id+'">'+esc(sel.script)+'</textarea></div>'+
      '<form class="form-row" data-form="ask" data-id="'+sel.id+'"><input type="text" id="r-ask" placeholder="Peça uma mudança: mais curto, mais engraçado..." aria-label="Pedir uma mudança no roteiro" maxlength="240"><button class="btn ghost"'+dis()+'>'+btnBusy('refine','Aplicar mudança','Ajustando...')+'</button></form>'+
      '<div class="row"><button class="btn ghost sm" data-act="mkscript" data-id="'+sel.id+'"'+dis()+'>'+btnBusy('script'+sel.id,'Gerar de novo','Criando roteiro...')+'</button>'+(sel.prev?'<button class="btn ghost sm" data-act="undo" data-id="'+sel.id+'">Desfazer última mudança</button>':'')+'</div>';
  }
  var openF=nm>0||sel.caption||ui.dtOpen===sel.id||['gravar','pronto','postado'].indexOf(sel.status)>=0;
  h+='<details class="dt"'+(openF?' open':'')+'><summary>Arquivos e legenda</summary><div class="field" style="margin-top:12px"><label for="p-files">Fotos ou vídeos do post</label>'+(nm?'<div class="mgrid">'+med.map(function(m,i){return mediaTile(m,i,nm,sel.id)}).join('')+'</div>':'')+
    '<input type="file" id="p-files" data-id="'+sel.id+'" multiple accept="image/*,video/*"'+dis()+'><small>'+(sel.format==='Carrossel'?'A ordem dos arquivos é a ordem do carrossel.':'Ficam guardados neste navegador.')+'</small></div>'+
    (S.gallery.length?'<div class="field" style="margin-top:14px"><label>Da galeria</label><div class="gstrip">'+S.gallery.slice(0,24).map(function(g){var u=murl(g.id);return u?'<button type="button" data-act="gadd" data-id="'+sel.id+'" data-gid="'+g.id+'" aria-label="Usar '+esc(g.name)+'">'+(g.type==='video'?'<video src="'+esc(u)+'#t=0.4" preload="metadata" muted playsinline></video>':'<img src="'+esc(u)+'" alt="">')+'</button>':''}).join('')+'</div></div>':'')+'<div class="field" style="margin-top:14px"><label for="r-cap">Legenda</label><textarea class="sm" id="r-cap" data-id="'+sel.id+'" placeholder="A legenda que vai junto com o post">'+esc(sel.caption||'')+'</textarea></div>'+
    '<div class="row" style="margin-top:10px"><button type="button" class="btn ghost sm" data-act="copycap">Copiar legenda</button>'+(sel.script?'<button type="button" class="btn ghost sm" data-act="capscript" data-id="'+sel.id+'">Pegar do roteiro</button>':'')+'</div></details>';
  if(sel.format==='Reels'||sel.format==='Vídeo longo'||sel.format==='Stories'){
    h+='<details class="dt"'+(sel.brief?' open':'')+'><summary>Ajuda para editar (opcional)</summary><p class="muted" style="margin:8px 0">Um passo a passo bem simples, para quem nunca editou vídeo.</p><textarea id="e-brief" data-id="'+sel.id+'" class="sm" placeholder="Clique no botão para gerar">'+esc(sel.brief||'')+'</textarea><div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="mkbrief" data-id="'+sel.id+'"'+dis()+'>'+btnBusy('brief'+sel.id,sel.brief?'Gerar de novo':'Como editar esse vídeo','Criando...')+'</button></div></details>';
  }
  return h+'</div></div>';
}
function vCal(){
  var m=ui.month,first=new Date(m.getFullYear(),m.getMonth(),1),start=monday(first);
  var h=head('<span style="text-transform:capitalize">'+MONTHS[m.getMonth()]+' '+m.getFullYear()+'</span>','',
    '<button class="btn ghost" data-act="planmenu"'+dis()+'>'+btnBusy('plan','Montar com ideias','Montando...')+'</button><button class="btn ghost sm" data-act="mo" data-d="-1" aria-label="Mês anterior">←</button><button class="btn ghost sm" data-act="mo" data-d="0">Hoje</button><button class="btn ghost sm" data-act="mo" data-d="1" aria-label="Próximo mês">→</button>')+noticeHTML()+(ui.planOpen?'<div class="planrow"><span class="muted" style="font-weight:700">Montar posts para:</span><button class="btn ghost sm" data-act="plan" data-from="0" data-n="1">Esta semana</button><button class="btn ghost sm" data-act="plan" data-from="1" data-n="1">Próxima semana</button><button class="btn ghost sm" data-act="plan" data-from="0" data-n="2">Duas semanas</button><button class="btn ghost sm" data-act="planmenu">Cancelar</button></div>':'')+'<div class="cal-wrap"><div class="cal-in"><div class="cal">';
  DOW.forEach(function(d){h+='<div class="cal-h">'+d+'</div>'});
  var weeks=Math.ceil(((first.getDay()+6)%7+new Date(m.getFullYear(),m.getMonth()+1,0).getDate())/7);
  for(var i=0;i<weeks*7;i++){
    var d=addDays(start,i),k=iso(d),ps=postsOn(k),out=d.getMonth()!==m.getMonth();
    h+='<div class="cell'+(out?' out':'')+(k===TODAY_ISO?' today':'')+'" data-act="newpost" data-date="'+k+'" role="button" tabindex="0"><b>'+d.getDate()+'</b>'+ps.slice(0,3).map(function(p){var dn=p.status==='postado';return '<span class="mrow'+(dn?' done':'')+'"><button type="button" class="mchk" data-act="postdone" data-id="'+p.id+'" aria-pressed="'+dn+'" aria-label="Marcar como postado">'+(dn?'✓':'')+'</button><button class="mini f-'+p.funnel+'" data-act="edit" data-id="'+p.id+'">'+esc(p.title)+'</button></span>'}).join('')+(ps.length>3?'<span class="muted" style="font-size:12px">+'+(ps.length-3)+'</span>':'')+'</div>';
  }
  return '<div class="calpage">'+h+'</div></div></div></div>';
}
function inspCard(c,n){
  return '<form class="q icard" data-form="insp" data-kind="'+esc(c.kind)+'"><h3><span class="tag '+c.cls+'" style="'+(c.cls?'':'background:var(--soft)')+'">'+esc(c.kind)+'</span></h3>'+
    c.fields.map(function(f){return '<input type="'+f[1]+'" name="'+f[0]+'" placeholder="'+esc(f[2])+'" aria-label="'+esc(c.kind+': '+f[2])+'" maxlength="220">'}).join('')+
    (c.file?'<input type="file" name="file" multiple accept="image/*,video/*" aria-label="Fotos ou vídeos">':'')+
    '<button class="btn sm" style="align-self:flex-start"'+dis()+'>Guardar</button></form>';
}
function galTile(g){
  var u=murl(g.id),on=ui.galSel.indexOf(g.id)>=0;
  return '<div class="gt'+(on?' on':'')+'"><button type="button" class="gv" data-act="galsel" data-id="'+g.id+'" aria-pressed="'+on+'" aria-label="Selecionar '+esc(g.name)+'">'+(u?(g.type==='video'?'<video src="'+esc(u)+'#t=0.4" preload="metadata" muted playsinline></video>':'<img src="'+esc(u)+'" alt="'+esc(g.name)+'">'):'<span class="muted" style="padding:20px;display:block">carregando...</span>')+'</button>'+(on?'<span class="gck">✓</span>':'')+(g.type==='video'?'<span class="play">vídeo</span>':'')+'<button type="button" class="gz" data-act="galview" data-id="'+g.id+'" aria-label="Ampliar">ampliar</button><button type="button" class="gx" data-act="galdel" data-id="'+g.id+'" aria-label="Tirar da galeria">×</button></div>';
}
function galPosts(){
  var ps=S.posts.slice().sort(function(a,b){return a.date<b.date?-1:1});
  if(!ps.length)return '<div class="empty-state">Nenhum post planejado ainda. Monte a semana no Início.</div>';
  return '<div class="pgrid">'+ps.map(function(p){
    var m=(p.media||[])[0],u=m?murl(m.id):'',dn=p.status==='postado';
    var th=u?(m.type==='video'?'<video src="'+esc(u)+'#t=0.4" preload="metadata" muted playsinline></video>':'<img src="'+esc(u)+'" alt="">'):'<span>'+esc(p.format)+'</span>';
    return '<article class="pcard'+(dn?' done':'')+'"><button type="button" class="pth f-'+esc(p.funnel)+'" data-act="edit" data-id="'+p.id+'" aria-label="Abrir post">'+th+'</button><div class="pb"><div class="meta"><span>'+fmtDay(p.date)+'</span><span>'+esc(statusLabel(p.status))+'</span></div><h3>'+esc(p.title)+'</h3><p class="'+(p.caption?'':'muted')+'">'+(p.caption?esc(p.caption.slice(0,140)):'Ainda sem legenda.')+'</p><div class="row">'+(p.caption?'<button class="btn ghost sm" data-act="copyc" data-id="'+p.id+'">Copiar legenda</button>':'')+'<button class="btn ghost sm" data-act="postdone" data-id="'+p.id+'">'+(dn?'Desmarcar':'Já postei')+'</button></div></div></article>';
  }).join('')+'</div>';
}
function vGaleria(){
  var n=S.gallery.length,ns=ui.galSel.length;
  var h=head('Galeria','')+noticeHTML()+'<div class="pills" style="margin-bottom:16px"><button type="button" class="pill" data-act="galtab" data-val="fotos" aria-pressed="'+(ui.galTab!=='posts')+'">Minhas fotos e vídeos</button><button type="button" class="pill" data-act="galtab" data-val="posts" aria-pressed="'+(ui.galTab==='posts')+'">Posts planejados</button></div>';
  if(ui.galTab==='posts')return h+galPosts();
  h+=
    '<label class="dz'+(n?' sm':'')+'" data-dz="gal" for="gal-files"><b>Solte aqui as fotos e vídeos que você já tem</b><span>ou clique para escolher. Depois eu ajudo a decidir o que postar com eles.</span></label><input type="file" id="gal-files" class="vh" multiple accept="image/*,video/*">';
  if(ns){
    h+='<div class="galbar"><b>'+ns+(ns===1?' selecionado':' selecionados')+'</b><button class="btn sm" data-act="galsug"'+dis()+'>'+btnBusy('galsug','Que posts dá para fazer?','Pensando...')+'</button><button class="btn ghost sm" data-act="galpost">Criar um post com eles</button><button class="btn ghost sm" data-act="galclear">Limpar</button></div>';
  } else if(n){h+='<p class="muted" style="margin:14px 0 4px">Toque nas fotos para escolher e veja que posts dá para fazer.</p>'}
  if(ui.galSug.length)h+='<section class="section"><h2>Sugestões</h2><div class="cards">'+ui.galSug.map(function(x,i){return ideaCard(x,'<button class="btn sm" data-act="galmk" data-i="'+i+'">Criar post</button><button class="x" data-act="galdrop" data-i="'+i+'" aria-label="Descartar">×</button>',null)}).join('')+'</div></section>';
  if(n)h+='<div class="ggrid">'+S.gallery.map(galTile).join('')+'</div>';
  return h;
}
function inspThumb(i){
  var src=i.media?murl(i.media):i.img;if(!src)return '';
  return '<button class="thumb" data-act="light" data-id="'+i.id+'" aria-label="Ver maior">'+((i.media&&i.isVideo)?'<video src="'+esc(src)+'#t=0.4" preload="metadata" muted playsinline></video>':'<img src="'+esc(src)+'" alt="'+esc(i.text)+'">')+(i.isVideo?'<span class="play">vídeo</span>':'')+'</button>';
}
function vInspo(){
  var h=head('Inspo','')+noticeHTML()+
    '<label class="dz" data-dz="insp" for="insp-files"><b>Solte aqui o que inspira você</b><span>Fotos do Pinterest, prints de perfis, vídeos que você gostou. Ou clique para escolher.</span></label><input type="file" id="insp-files" class="vh" multiple accept="image/*,video/*"><div class="igrid" style="margin-top:14px">'+INSP_CARDS.map(inspCard).join('')+'</div>';
  if(S.inspirations.length){
    h+='<ul class="insp">'+S.inspirations.map(function(i){return '<li>'+inspThumb(i)+((i.text||i.note||i.url)?'<div class="body"><div><small>'+esc(i.kind)+'</small>'+esc(i.text)+(i.note&&i.note!==i.text?'<br><span class="muted">'+esc(i.note)+'</span>':'')+(i.url&&/^https:\/\//.test(i.url)?'<br><a href="'+esc(i.url)+'" target="_blank" rel="noopener">abrir link</a>':'')+'</div><button class="x" data-act="delinsp" data-id="'+i.id+'" aria-label="Apagar">×</button></div>':'<button class="x ix" data-act="delinsp" data-id="'+i.id+'" aria-label="Apagar">×</button>')+'</li>'}).join('')+'</ul>';
  }

  h+='<section class="section"><h2>Tendências que vi</h2><p class="muted">Um áudio, formato de vídeo ou assunto que está bombando. A IA usa o que você anota aqui para criar ideias melhores. No futuro, a Vitrine vai buscar isso sozinha.</p><div class="pills" style="margin:10px 0">'+TKINDS.map(function(k){return '<button type="button" class="pill" data-act="tkind" data-val="'+k+'" aria-pressed="'+(ui.tkind===k)+'">'+k+'</button>'}).join('')+'</div>'+
    '<form class="form-row" data-form="trend"><input type="text" id="new-trend" value="'+esc(ui.tdraft)+'" placeholder="'+(ui.tkind==='Áudio'?'Ex.: áudio de bastidores que está viralizando':ui.tkind==='Formato'?'Ex.: vídeo de arrumar a mesa em silêncio':'Ex.: look para formatura')+'" aria-label="Anotar tendência" maxlength="160"><button class="btn ghost">Anotar</button></form>'+
    (S.trends.length?'<ul class="trendl">'+S.trends.map(function(t){return '<li><span class="tag" style="background:var(--soft)">'+esc(t.kind||'Assunto')+'</span><span>'+esc(t.text)+'</span><button class="x" data-act="deltrend" data-id="'+t.id+'" aria-label="Apagar">×</button></li>'}).join('')+'</ul>':'<p class="empty">Nada anotado ainda.</p>')+'</section>';
  return h;
}
function chips(list,sel,act,key){
  return '<div class="pills">'+list.map(function(v){return '<button type="button" class="pill" data-act="'+act+'"'+(key?' data-key="'+key+'"':'')+' data-val="'+esc(v)+'" aria-pressed="'+(sel.indexOf(v)>=0)+'">'+esc(v)+'</button>'}).join('')+'</div>';
}
function igLink(h){
  h=(h||'').trim();
  return /^[A-Za-z0-9._]{1,30}$/.test(h)?'<a href="https://www.instagram.com/'+esc(h)+'/" target="_blank" rel="noopener" style="color:var(--accent);font-weight:700">abrir perfil</a>':'Só o nome do perfil, sem o link.';
}
function specSection(){
  var q=S.brand.q;
  function ta(key,label,ph){return '<div class="q"'+(key==='extra'?' style="grid-column:1/-1"':'')+'><div class="field"><label for="d-'+key+'">'+label+'</label><textarea class="sm" id="d-'+key+'" data-q="'+key+'" placeholder="'+esc(ph)+'">'+esc(q[key])+'</textarea></div></div>'}
  return '<section class="section"><h2>Detalhes da sua marca</h2><p class="muted">A IA segue isso nas ideias e nos roteiros.</p><div class="qgrid">'+
    ta('focus','O que você mais quer destacar?','Ex.: meus colares artesanais. É o que mais vendo.')+
    ta('deemph','O que você vende pouco ou não quer destacar?','Ex.: quase não vendo brincos, então não faça posts sobre eles.')+
    ta('diff','O que deixa a sua marca diferente?','Ex.: lançamentos em pequenas quantidades, a peça pode não voltar.')+
    ta('rules','Regras da marca','Ex.: nunca falar de desconto, sempre chamar de peça, preço só na legenda.')+
    ta('extra','Mais alguma instrução para a IA?','Escreva do seu jeito, como se explicasse para uma assistente nova.')+
    '</div></section>';
}
function swatches(cur,act){
  return '<div class="sw-row">'+PALETTES.map(function(p){return '<button type="button" class="swatch" data-act="'+act+'" data-h="'+p[1]+'" aria-label="Cor '+p[0]+'" aria-pressed="'+(p[1]===cur)+'" style="background:hsl('+p[1]+' 74% '+p[2]+'%)"></button>'}).join('')+'</div>';
}
function ti(k){return '<button type="button" class="ti" data-act="term" data-key="'+k+'" aria-label="O que é '+esc(TERMS[k][0])+'" aria-expanded="'+(ui.term===k)+'">?</button>'}
function termBox(k){var ks=Array.isArray(k)?k:[k];if(!ui.term||ks.indexOf(ui.term)<0)return '';var t=TERMS[ui.term];return '<div class="termbox"><b>'+esc(t[0])+'</b><p>'+esc(t[1])+'</p></div>'}
function brl(n){n=Number(n)||0;return 'R$ '+n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
function pc(x){return (x*100).toFixed(1).replace('.',',')+'%'}
function r2(x){return Math.round(x*100)/100}
function ym(d){return String(d).slice(0,7)}
function monthSales(m){return S.money.sales.filter(function(x){return ym(x.date)===m})}
function sumV(a){return a.reduce(function(t,x){return t+(+x.value||0)},0)}
function fixedTotal(){return S.money.fixed.reduce(function(t,x){return t+(+x.value||0)},0)}
function newCalc(){return {id:null,photo:'',name:'',cost:'',pack:'',other:'',cac:'',adspend:'',adnew:'',fee:'',extra:'',mode:'margem',vals:{margem:'40',markup:'100',preco:''},units:'20',inc:false}}
function calcNums(c){
  var n=parseNum,V=n(c.cost)+n(c.pack)+n(c.other)+n(c.cac),E=n(c.extra),f=n(c.fee)/100,N=Math.max(1,Math.round(n(c.units))||1),fx=fixedTotal(),F=c.inc?fx/N:0,B=V+E+F,val=n(c.vals[c.mode]),price=0;
  if(c.mode==='margem'){var d=1-f-val/100;price=d>0?B/d:0}else if(c.mode==='markup'){price=B*(1+val/100)}else price=val;
  var fee=price*f,profit=price-B-fee,contrib=price-V-E-fee;
  return {V:V,E:E,F:F,B:B,f:f,N:N,fx:fx,price:price,fee:fee,profit:profit,margin:price>0?profit/price:0,mark:B>0?(price-B)/B:0,
    fat:price*N,lucroMes:profit*N-(c.inc?0:fx),equil:(fx>0&&contrib>0)?Math.ceil(fx/contrib):0};
}
function kv(a,b,cls){return '<div class="kv'+(cls?' '+cls:'')+'"><span>'+a+'</span><b>'+b+'</b></div>'}
function calcOutHTML(){
  var c=ui.calc,r=calcNums(c);
  if(!(r.price>0))return '<p class="muted">Preencha o custo da peça e escolha como quer calcular. O preço aparece aqui.</p>';
  var n=parseNum;
  var rows=kv('Mercadoria',brl(n(c.cost)))+(n(c.pack)?kv('Embalagem',brl(n(c.pack))):'')+(n(c.other)?kv('Frete e outros',brl(n(c.other))):'')+(n(c.cac)?kv('Custo de conquistar o cliente',brl(n(c.cac))):'')+(r.fee>0?kv('Taxas',brl(r.fee)):'')+(r.E>0?kv('Valor fixo incluso',brl(r.E)):'')+(r.F>0?kv('Custos fixos rateados',brl(r.F)):'')+kv('Lucro',brl(r.profit),'lucro');
  return '<small class="lab">Preço de venda</small><div class="big">'+brl(r2(r.price))+'</div>'+(r.profit<0?'<p class="warn">Com esse preço você perde dinheiro em cada peça.</p>':'')+
    '<div class="kvs">'+kv('Lucro por peça',brl(r.profit))+kv('Margem real',pc(r.margin))+kv('Markup real',pc(r.mark))+'</div>'+
    '<h3>Para onde vai o preço</h3><div class="kvs">'+rows+'</div>'+
    '<h3>Se eu vender '+r.N+' peças no mês</h3><div class="kvs">'+kv('Faturamento',brl(r.fat))+kv('Lucro do mês',brl(r.lucroMes))+(r.fx>0?kv('Ponto de equilíbrio',r.equil?r.equil+' peças':'sem lucro por peça'):'')+'</div>'+(c.inc||!r.fx?'':'<p class="hintl">O lucro do mês já desconta '+brl(r.fx)+' de custos fixos.</p>');
}
function saveProduct(){
  var c=ui.calc,r=calcNums(c),n=parseNum;
  if(!c.name.trim()){ui.msg='Dê um nome ao produto para salvar.';render();return}
  if(!(r.price>0)){ui.msg='Calcule o preço antes de salvar.';render();return}
  var p={id:c.id||uid(),photo:c.photo||'',name:c.name.trim(),price:r2(r.price),vc:r2(r.V+r.E),fee:n(c.fee),calc:JSON.parse(JSON.stringify(c))};
  p.calc.id=p.id;
  var ix=S.money.products.findIndex(function(x){return x.id===p.id});
  if(ix>=0)S.money.products[ix]=p;else S.money.products.push(p);
  ui.calc.id=p.id;save();ui.msg='Produto salvo. Agora ele aparece nas vendas.';render();
}
function loadProduct(id){var p=S.money.products.filter(function(x){return x.id===id})[0];if(p){ui.calc=Object.assign(newCalc(),JSON.parse(JSON.stringify(p.calc)),{id:p.id});render();window.scrollTo(0,0)}}
async function addProductPhoto(f){
  if(!f||!/^image\//.test(f.type))return;
  var b=await prepImage(f),sm=await shrink(b,1000),blob=sm||b,id=uid(),ok=await mput(id,blob);
  if(!ok){ui.msg='Neste navegador não consegui guardar a foto.';render();return}
  MURL[id]=URL.createObjectURL(blob);ui.calc.photo=id;render();
}
function fillSale(){
  var sel=document.getElementById('sl-prod'),p=S.money.products.filter(function(x){return x.id===sel.value})[0],q=Math.max(1,parseInt(document.getElementById('sl-qty').value,10)||1);
  if(p)document.getElementById('sl-val').value=r2(p.price*q).toFixed(2).replace('.',',');
}
function saleSubmit(){
  var d=document.getElementById('sl-date').value||TODAY_ISO,pid=document.getElementById('sl-prod').value,q=Math.max(1,parseInt(document.getElementById('sl-qty').value,10)||1),v=parseNum(document.getElementById('sl-val').value),ds=document.getElementById('sl-desc').value.trim();
  if(!(v>0)){ui.msg='Escreva o valor da venda.';render();return}
  var p=S.money.products.filter(function(x){return x.id===pid})[0],x={id:uid(),date:d,desc:p?p.name:(ds||'Venda'),prod:p?p.id:'',qty:q,value:v};
  if(p)x.profit=r2(v-p.vc*q-v*(p.fee/100));
  S.money.sales.push(x);save();ui.msg='Venda registrada.';render();
}
function vFin(){
  var tabs=[['resumo','Resumo'],['vendas','Vendas'],['preco','Preço e custos'],['termos','Aprender']];if(ui.finTab==='custos')ui.finTab='preco';
  var h=head('Finanças',esc(S.brand.name||'Seu negócio')+' · '+MONTHS[new Date().getMonth()]+' de '+new Date().getFullYear())+noticeHTML()+'<div class="pills" style="margin-bottom:18px">'+tabs.map(function(t){return '<button type="button" class="pill" data-act="ftab" data-val="'+t[0]+'" aria-pressed="'+(ui.finTab===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>';
  return h+({resumo:finResumo,vendas:finVendas,preco:finPreco,termos:finTermos}[ui.finTab]||finResumo)();
}
function avgPrice(){var p=S.money.products;return p.length?p.reduce(function(t,x){return t+x.price},0)/p.length:0}
function finResumo(){
  var m=ym(TODAY_ISO),ms=monthSales(m),sold=sumV(ms),prof=ms.reduce(function(t,x){return t+(+x.profit||0)},0),fx=fixedTotal(),goal=+S.money.goal||0,pct=goal?Math.min(100,Math.round(sold*100/goal)):0,cnt=ms.reduce(function(t,x){return t+(+x.qty||1)},0);
  function tile(l,k,v){return '<div class="tile"><small>'+l+(k?ti(k):'')+'</small><b data-count="'+v+'" data-fmt="brl">'+brl(v)+'</b></div>'}
  var h='<div class="tiles">'+tile('Vendido','faturamento',sold)+tile('Lucro das vendas','lucro',prof)+tile('Custos fixos','fixo',fx)+tile('Sobrou no mês','',prof-fx)+'</div>'+termBox(['faturamento','lucro','fixo']);
  if(!S.money.sales.length&&!S.money.products.length)h+='<section class="panel start"><h2>Comece por aqui</h2><p class="muted">Calcule o preço de um produto e depois registre suas vendas. Os números do mês aparecem sozinhos.</p><div class="row"><button class="btn" data-act="ftab" data-val="preco">Calcular um preço</button><button class="btn ghost" data-act="ftab" data-val="vendas">Registrar uma venda</button></div></section>';
  var tk=cnt?sold/cnt:avgPrice(),ins='';
  if(goal>0){ins=sold>=goal?'Meta batida. Agora é manter o ritmo.':'Faltam '+brl(goal-sold)+(tk>0?'. Com ticket médio de '+brl(tk)+', são mais '+Math.ceil((goal-sold)/tk)+' vendas.':'.')}
  h+='<section class="panel"><div class="row" style="justify-content:space-between"><h2>Meta de vendas do mês</h2><div class="inl"><span class="muted">R$</span><input type="text" inputmode="decimal" id="fin-goal" value="'+(goal?String(goal).replace('.',','):'')+'" placeholder="0,00" aria-label="Meta de vendas do mês"></div></div>'+(goal?'<div class="bar"><i style="width:'+pct+'%"></i></div><p style="margin:10px 0 0">'+esc(ins)+'</p>':'<p class="muted">Escreva quanto você quer vender este mês e acompanhe o progresso aqui.</p>')+'</section>';
  var ap=cnt?prof/cnt:(S.money.products.length?S.money.products.reduce(function(t,x){return t+(x.price-x.vc-x.price*x.fee/100)},0)/S.money.products.length:0);
  if(fx>0&&ap>0)h+='<section class="panel"><h3>Para pagar os custos fixos'+ti('equilibrio')+'</h3><p style="margin:8px 0 0">Com lucro médio de '+brl(ap)+' por peça, você precisa vender cerca de <b>'+Math.ceil(fx/ap)+' peças</b> por mês só para cobrir os '+brl(fx)+' de custos fixos. Neste mês você já vendeu '+cnt+'.</p>'+termBox('equilibrio')+'</section>';
  return h;
}
function finVendas(){
  var m=ui.salesM||ym(TODAY_ISO),ms=monthSales(m).sort(function(a,b){return a.date<b.date?1:-1}),opts='<option value="">Outro produto</option>'+S.money.products.map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+' ('+brl(p.price)+')</option>'}).join('');
  var h='<section class="panel"><h2>Registrar venda</h2><form data-form="sale" class="saleform"><div class="field"><label for="sl-date">Dia</label><input type="date" id="sl-date" value="'+TODAY_ISO+'"></div><div class="field"><label for="sl-prod">Produto</label><select id="sl-prod">'+opts+'</select></div><div class="field"><label for="sl-desc">Se for outro, o que foi</label><input type="text" id="sl-desc" maxlength="60" placeholder="Ex.: pedido da Ana"></div><div class="field"><label for="sl-qty">Quantidade</label><input type="number" id="sl-qty" min="1" value="1"></div><div class="field"><label for="sl-val">Valor total (R$)</label><input type="text" inputmode="decimal" id="sl-val" placeholder="0,00"></div><button class="btn">Registrar</button></form>'+(S.money.products.length?'':'<p class="hintl">Salve produtos na aba Preço para escolher aqui e ver o lucro de cada venda.</p>')+'</section>';
  var months=[];for(var i=5;i>=0;i--){var d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);months.push({k:d.getFullYear()+'-'+pad(d.getMonth()+1),l:MONTHS[d.getMonth()].slice(0,3)})}
  months.forEach(function(x){x.v=sumV(monthSales(x.k))});var mx=Math.max.apply(null,months.map(function(x){return x.v}).concat([1]));
  var mi=parseInt(m.slice(5,7),10),my=parseInt(m.slice(0,4),10),nd=new Date(my,mi,0).getDate(),dv=[];for(var q=1;q<=nd;q++)dv.push(0);
  monthSales(m).forEach(function(x){var dd=parseInt(x.date.slice(8,10),10);if(dd>=1&&dd<=nd)dv[dd-1]+=(+x.value||0)});
  var dmx=Math.max.apply(null,dv.concat([1]));
  h+='<section class="panel"><h3>Últimos 6 meses</h3><p class="muted">Clique em um mês para ver os dias dele.</p><div class="mbars">'+months.map(function(x){return '<button type="button" class="mb mbtn" data-act="smonth" data-m="'+x.k+'" aria-pressed="'+(x.k===m)+'" aria-label="Ver '+x.l+'"><span class="mv">'+(x.v?brl(x.v).replace(',00',''):'')+'</span><i style="height:'+Math.max(3,Math.round(x.v*100/mx))+'%"></i><small>'+x.l+'</small></button>'}).join('')+'</div></section>'+
    '<section class="panel"><h3>Dia a dia em '+MONTHS[mi-1]+'</h3><div class="dbars">'+dv.map(function(v,n){return '<div class="db" title="Dia '+(n+1)+': '+brl(v)+'"><i style="height:'+(v?Math.max(4,Math.round(v*100/dmx)):2)+'%"></i><small>'+((n+1)%5===0||n===0?(n+1):'')+'</small></div>'}).join('')+'</div></section>';
  h+='<section class="panel"><h3>Vendas de '+MONTHS[mi-1]+' ('+ms.length+')</h3>'+(ms.length?'<ul class="sales">'+ms.map(function(x){return '<li><span class="sd">'+x.date.slice(8)+'/'+x.date.slice(5,7)+'</span><span class="st">'+esc(x.desc)+(x.qty>1?' · '+x.qty+' un.':'')+'</span><b>'+brl(x.value)+'</b><button class="x" data-act="delsale" data-id="'+x.id+'" aria-label="Apagar venda">×</button></li>'}).join('')+'</ul>':'<p class="muted">Nenhuma venda registrada neste mês.</p>')+'</section>';
  return h;
}
function finPreco(){
  var c=ui.calc;
  function fld(id,label,key,ph,x){return '<div class="field"><label for="'+id+'">'+label+(x||'')+'</label><input type="text" inputmode="decimal" id="'+id+'" data-calc="'+key+'" value="'+esc(c[key])+'" placeholder="'+ph+'"></div>'}
  var modes=[['margem','Margem de lucro'],['markup','Markup'],['preco','Já sei o preço']],vl={margem:'Margem de lucro que eu quero (%)',markup:'Markup que eu quero (%)',preco:'Preço que vou cobrar (R$)'}[c.mode];
  var h='<div class="split2"><section class="panel"><div class="row" style="justify-content:space-between"><h2>Calculadora de preço</h2>'+(c.id?'<span class="muted">editando um produto salvo</span>':'')+'</div>'+
   '<div class="prow"><div class="pph">'+(c.photo&&murl(c.photo)?'<img src="'+esc(murl(c.photo))+'" alt="Foto do produto">':'<span>Foto</span>')+'</div><div style="flex:1;min-width:0"><div class="field"><label for="c-name">Produto</label><input type="text" id="c-name" data-calc="name" value="'+esc(c.name)+'" placeholder="Ex.: brinco de argola" maxlength="50"></div><label class="btn ghost sm" for="c-photo" style="cursor:pointer">'+(c.photo?'Trocar foto':'Tirar ou escolher foto')+'</label><input type="file" id="c-photo" class="vh" accept="image/*"></div></div>'+
   '<div class="grid2">'+fld('c-cost','Custo da mercadoria (R$)','cost','0,00',ti('custo'))+fld('c-pack','Embalagem (R$)','pack','0,00')+fld('c-other','Frete e outros (R$)','other','0,00')+fld('c-fee','Taxas sobre a venda (%)','fee','0',ti('taxa'))+'</div>'+termBox(['custo','taxa'])+
   fld('c-cac','Custo para conquistar um cliente (R$)','cac','0,00',ti('cac'))+termBox('cac')+'<div class="cachelp">Não sabe? Gastei R$ <input type="text" inputmode="decimal" data-calc="adspend" value="'+esc(c.adspend)+'" aria-label="Quanto gastei em divulgação" placeholder="0"> e vieram <input type="text" inputmode="numeric" data-calc="adnew" value="'+esc(c.adnew)+'" aria-label="Clientes novos" placeholder="0"> clientes <button type="button" class="btn ghost sm" data-act="cacuse">Calcular</button></div>'+
   fld('c-extra','Valor fixo dentro do preço (R$)','extra','0,00')+'<small class="muted" style="display:block;margin:-4px 0 12px">Entra no preço, mas não conta como lucro. Por exemplo: uma reserva para repor estoque.</small>'+
   '<div class="row" style="margin:4px 0 10px"><span class="muted" style="font-weight:700">Quero pensar por</span>'+modes.map(function(m){return '<button type="button" class="pill" data-act="calcmode" data-val="'+m[0]+'" aria-pressed="'+(c.mode===m[0])+'">'+m[1]+'</button>'}).join('')+'<button type="button" class="tlink" data-act="term" data-key="mm">Qual a diferença?</button></div>'+termBox('mm')+
   '<div class="field"><label for="c-val">'+vl+'</label><input type="text" inputmode="decimal" id="c-val" data-calc="val" value="'+esc(c.vals[c.mode])+'"></div>'+
   fld('c-units','Quantas peças quero vender por mês','units','20')+
   '<div class="row" style="margin:2px 0 12px"><button type="button" class="pill" data-act="calcinc" aria-pressed="'+c.inc+'">Incluir meus custos fixos no preço</button>'+ti('fixo')+'</div>'+termBox('fixo')+
   (c.inc&&!fixedTotal()?'<p class="hintl">Você ainda não colocou custos fixos. Adicione na aba Custos.</p>':'')+
   '<div class="row"><button class="btn" data-act="calcsave">'+(c.id?'Atualizar produto':'Salvar produto')+'</button><button class="btn ghost" data-act="calcnew">Novo cálculo</button></div></section>'+
   '<section class="panel out"><div id="calc-out">'+calcOutHTML()+'</div></section></div>';
  h+='<section class="panel"><div class="row" style="justify-content:space-between"><h2>Custos fixos do mês'+ti('fixo')+'</h2><b>'+brl(fixedTotal())+'</b></div>'+(ui.term==='fixo'?'':'')+(S.money.fixed.length?'<ul class="sales">'+S.money.fixed.map(function(x){return '<li><span class="st">'+esc(x.name)+'</span><b>'+brl(x.value)+'</b><button class="x" data-act="delfixed" data-id="'+x.id+'" aria-label="Apagar custo">×</button></li>'}).join('')+'</ul>':'<p class="muted">Coloque o que você paga todo mês, como ferramentas, assinaturas e site.</p>')+'<form class="form-row" data-form="fixed" style="margin-top:12px"><input type="text" id="fx-name" placeholder="O que é (ex.: Canva)" aria-label="Nome do custo" maxlength="50"><input type="text" inputmode="decimal" id="fx-val" placeholder="Valor (R$)" aria-label="Valor" style="max-width:150px"><button class="btn ghost sm">Adicionar</button></form></section>';
  h+='<section class="panel"><h3>Meus produtos ('+S.money.products.length+')</h3>'+(S.money.products.length?'<ul class="sales">'+S.money.products.map(function(p){var lp=p.price-p.vc-p.price*p.fee/100;return '<li>'+(p.photo&&murl(p.photo)?'<img class="pthumb" src="'+esc(murl(p.photo))+'" alt="">':'')+'<span class="st"><b>'+esc(p.name)+'</b><br><span class="muted">lucro de '+brl(lp)+' por peça</span></span><b>'+brl(p.price)+'</b><button class="btn ghost sm" data-act="calcload" data-id="'+p.id+'">Abrir</button><button class="x" data-act="delprod" data-id="'+p.id+'" aria-label="Apagar produto">×</button></li>'}).join('')+'</ul>':'<p class="muted">Salve um produto para usar nas vendas.</p>')+'</section>';
  return h;
}
function finTermos(){
  var groups=[['Custos',['custo','variavel','fixo','estoque','capgiro','caixa']],['Preço e lucro',['mm','taxa','lucro','equilibrio','psico','desconto']],['Clientes e vendas',['faturamento','ticket','cac','ltv','recompra','conversao','b2c','b2b','atacado']],['Marketing',['alcance','engajamento','nicho','proposta','roi']],['Começando',['mei','fornecedor','sazonal']]],cur=ui.learn&&TERMS[ui.learn],n=0;
  var h='<form class="panel askl" data-form="learnq"><label for="l-q"><b>O que você quer aprender?</b></label><div class="form-row" style="margin-top:8px"><input type="text" id="l-q" value="'+esc(ui.learnQ||'')+'" placeholder="Ex.: como saber se vale a pena fazer promoção?" maxlength="160"><button class="btn"'+(ui.learnBusy?' disabled':'')+'>'+(ui.learnBusy?'Pensando...':'Perguntar')+'</button></div>'+(ui.learnAns?'<div class="termbox"><b>'+esc(ui.learnAns.q)+'</b><p>'+esc(ui.learnAns.text)+'</p></div>':'')+'</form>';
  if(cur)h+='<section class="panel learn"><small class="lab">Você escolheu</small><h2>'+esc(cur[0])+'</h2><p class="lp">'+esc(cur[1])+'</p></section>';
  groups.forEach(function(g){
    h+='<h3 class="lgt">'+g[0]+'</h3><div class="ltiles">'+g[1].map(function(k){return '<button type="button" class="ltile c'+((n++)%3)+(ui.learn===k?' on':'')+'" data-act="learn" data-key="'+k+'" aria-pressed="'+(ui.learn===k)+'">'+esc(TERMS[k][0])+'</button>'}).join('')+'</div>';
  });
  return h;
}
function brandPanel(){
  var b=S.brand,cs=b.colors||[],lg=b.logo&&murl(b.logo);
  return '<section class="panel brandp"><h2>Identidade da marca</h2><p class="muted">Logo, cores e estilo. A IA usa isso para combinar as ideias com o visual da sua marca.</p><div class="brandrow"><div class="logobox">'+(lg?'<img src="'+esc(lg)+'" alt="Logo">':'<span>Logo</span>')+'</div><div style="position:relative"><label class="btn ghost sm" for="b-logo" style="cursor:pointer">'+(b.logo?'Trocar logo':'Adicionar logo')+'</label><input type="file" id="b-logo" class="vh" accept="image/*"></div>'+
    '<div class="colrow"><span class="muted">Cores</span>'+[0,1,2,3].map(function(i){return '<input type="color" id="bc-'+i+'" data-bcolor="'+i+'" value="'+(cs[i]||'#dddddd')+'" class="'+(cs[i]?'':'unset')+'" aria-label="Cor '+(i+1)+' da marca">'}).join('')+'</div></div>'+
    '<div class="field" style="margin:12px 0 0"><label for="b-style">Palavras que descrevem o estilo</label><input type="text" id="b-style" value="'+esc(b.style||'')+'" placeholder="Ex.: delicado, dourado, minimalista, romântico" maxlength="120"></div>'+
    '<div class="row" style="margin-top:10px"><span class="muted">Fotos e vídeos da marca ficam na Galeria.</span><button class="btn ghost sm" data-act="go" data-view="galeria">Abrir Galeria</button></div></section>';
}
async function addLogo(f){
  if(!f||!/^image\//.test(f.type))return;
  var b=await prepImage(f),sm=await shrink(b,500),blob=sm||b,id=uid(),ok=await mput(id,blob);
  if(!ok){ui.msg='Neste navegador não consegui guardar o logo.';render();return}
  MURL[id]=URL.createObjectURL(blob);S.brand.logo=id;save();render();
}
function jtabs(){var t=ui.jtab||'sobre';return '<div class="pills"><button type="button" class="pill" data-act="jtab" data-val="sobre" aria-pressed="'+(t==='sobre')+'">Sobre o negócio</button><button type="button" class="pill" data-act="jtab" data-val="posts" aria-pressed="'+(t==='posts')+'">Preferências de posts</button></div>'}
function vJornada(){
  if(ui.jtab==='posts')return head(S.mode==='have'?'Meu negócio':'Jornada','O que você quer (e não quer) nos seus posts, quem é a sua cliente e quando postar.',jtabs())+noticeHTML()+perfilMarca();
  return vJornadaCards();
}
function vJornadaCards(){
  var cards,dn,pct;
  if(S.mode==='have'&&!S.journey.haveInit){S.journey.haveInit=true;S.journey.cards=S.journey.cards.filter(function(c){return !(['primeiras','preco','divulgar'].indexOf(c.id)>=0&&!(c.text&&c.text.trim()))});[['tom','Meu jeito de falar','Como você fala com as clientes? Mais amiga, mais elegante, mais engraçada?'],['melhor','O que mais vende e funciona','Quais peças ou posts deram mais resultado até agora?'],['evitar','O que eu não quero fazer','Assuntos, formatos ou palavras que não combinam com a sua marca.'],['historia','A história da marca','Como começou e por que você faz isso.']].forEach(function(c){if(!S.journey.cards.some(function(x){return x.id===c[0]}))S.journey.cards.push({id:c[0],title:c[1],hint:c[2],ph:'',text:''})});save()}
  var cards0=S.journey.cards;cards=cards0;dn=cards.filter(function(c){return c.text&&c.text.trim()}).length;pct=cards.length?Math.round(dn*100/cards.length):0;
  var h=head(S.mode==='have'?'Meu negócio':'Jornada',S.mode==='have'?'Conte como é a sua marca. Quanto mais você escrever, mais as ideias ficam com a sua cara.':'Monte o seu negócio do seu jeito. Preencha na ordem que quiser.',
    jtabs()+'<button class="btn" data-act="cardsug"'+dis()+'>'+btnBusy('cardsug','Tópicos para o meu negócio','Pensando...')+'</button>')+noticeHTML()+'<p class="muted" style="max-width:70ch;margin:-4px 0 14px">Pra que serve isso? Aqui você organiza a cabeça do negócio. E é o que a IA lê para criar ideias, roteiros e legendas com a sua cara: quanto mais você escrever, menos genérico fica.</p>'+
    brandPanel()+'<div class="jbar"><b>'+dn+' de '+cards.length+' preenchidos</b><div class="bar"><i style="width:'+pct+'%"></i></div></div><div class="cgrid">';
  cards.forEach(function(c){
    var has=c.text&&c.text.trim(),help=ui.cardHelp[c.id];
    h+='<article class="ccard'+(has?' has':'')+'"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3>'+esc(c.title)+'</h3>'+(c.custom?'<button class="x" data-act="delcard" data-id="'+c.id+'" aria-label="Apagar tópico">×</button>':'')+'</div>'+(c.hint?'<p class="muted">'+esc(c.hint)+'</p>':'')+
      (c.link?'<button class="btn ghost sm" data-act="go" data-view="'+c.link+'">'+esc(c.linkText||'Abrir')+'</button>':'')+
      '<textarea data-card="'+c.id+'" rows="4" aria-label="'+esc(c.title)+'" placeholder="'+esc(c.ph||'Escreva do seu jeito')+'">'+esc(c.text||'')+'</textarea>'+
      '<div class="row"><button class="btn ghost sm" data-act="cardhelp" data-id="'+c.id+'"'+dis()+'>'+btnBusy('ch'+c.id,'Me ajuda','Pensando...')+'</button></div>'+(help?'<div class="chelp">'+esc(help)+'</div>':'')+'</article>';
  });
  h+='</div><form class="form-row" data-form="card" style="margin-top:16px"><input type="text" id="new-card" placeholder="Adicionar um tópico meu (ex.: Fornecedores)" aria-label="Novo tópico" maxlength="60"><button class="btn ghost sm">Adicionar</button></form>';
  var filled=cards.filter(function(c){return c.text&&c.text.trim()});
  if(filled.length)h+='<details class="dt" style="margin-top:18px"><summary>Ver o resumo do meu negócio</summary><div class="resumo">'+filled.map(function(c){return '<h3>'+esc(c.title)+'</h3><p>'+esc(c.text)+'</p>'}).join('')+'</div></details>';
  return h;
}
async function cardHelp(id){
  var c=S.journey.cards.filter(function(x){return x.id===id})[0];if(!c)return;
  if(!SAMPLE){ui.msg='Isso vai funcionar quando a IA for ligada, na próxima fase.';render();return}
  ui.busy='ch'+id;ui.msg='';render();
  try{
    var r=await SAMPLE(ctx()+'\n\nTópico: '+c.title+(c.hint?' ('+c.hint+')':'')+'\nO que ela escreveu até agora: '+(c.text&&c.text.trim()?c.text.trim():'nada ainda')+'\n\n'+(c.text&&c.text.trim()?'Diga em 2 frases o que está bom e o que falta. Depois dê 3 sugestões curtas para melhorar ou completar.':'Dê 3 exemplos curtos e específicos para o negócio dela, para ela se inspirar.')+' Responda em texto simples, sem formatação, no máximo 90 palavras. '+STYLE,{cache:false});
    ui.cardHelp[id]=String(r.text||'').trim();
  }catch(e){ui.msg=errMsg(e)}
  ui.busy=null;render();
}
async function cardSuggest(){
  if(!SAMPLE){ui.msg='Isso vai funcionar quando a IA for ligada, na próxima fase.';render();return}
  ui.busy='cardsug';ui.msg='';render();
  try{
    var r=await SAMPLE.json(ctx()+'\n\nTópicos que ela já tem: '+S.journey.cards.map(function(c){return c.title}).join('; ')+'.\n\nSugira 3 tópicos a mais que sejam específicos para ESSE tipo de negócio, que quem está começando precisa pensar (ex.: para bolos, uma receita base e a validade; para roupas, quem confecciona). Nada genérico. Responda só com um array JSON: [{"title":"título curto","hint":"o que ela deve escrever, 1 frase"}]. '+STYLE,{cache:false});
    var n=0;if(Array.isArray(r))r.slice(0,4).forEach(function(x){if(x&&typeof x.title==='string'&&x.title.trim()){S.journey.cards.push({id:uid(),title:x.title.trim().slice(0,60),hint:String(x.hint||'').slice(0,140),ph:'',text:'',custom:true});n++}});
    save();if(!n)ui.msg='Não veio nada novo. Tente de novo.'
  }catch(e){ui.msg=errMsg(e)}
  ui.busy=null;render();
}
function bextra(b){return (b.who&&b.who.length?' Quer vender para: '+b.who.join(', ')+'.':'')+(b.work&&b.work.length?' Gosta de trabalhar assim: '+b.work.join(', ')+'.':'')}
function bchips(list,sel,key,single){
  var all=single?list:list.concat(sel.filter(function(x){return list.indexOf(x)<0}));
  return '<div class="pills">'+all.map(function(v){var on=single?sel===v:sel.indexOf(v)>=0;return '<button type="button" class="pill" data-act="'+(single?'bset':'btog')+'" data-key="'+key+'" data-val="'+esc(v)+'" aria-pressed="'+on+'">'+esc(v)+'</button>'}).join('')+'</div>';
}
function bidea(r,btns){
  return r.loading?'<article class="idea loading t-atrair"><span class="hand">Pensando...</span><p>Procurando outra ideia.</p></article>':'<article class="idea t-'+['atrair','conectar','vender'][(r.name||'').length%3]+'"><h3>'+esc(r.name)+'</h3><p>'+esc(r.pitch)+'</p>'+(r.why?'<div class="meta">Por que combina com você: '+esc(r.why)+'</div>':'')+(r.cost?'<div class="meta">Para começar: '+esc(r.cost)+'</div>':'')+((r.steps&&r.steps.length)?'<ul class="bsteps">'+r.steps.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'')+'<div class="row">'+btns+'</div></article>';
}
function vBrain(){
  var b=S.brain;b.work=b.work||[];b.who=b.who||[];
  var h=head('Brainstorm','Ainda não sabe que negócio criar? Responda rápido e veja ideias.')+noticeHTML()+
   '<div class="panel"><div class="field" style="margin:0"><label for="b-idea">Já pensou em alguma coisa? Escreva aqui, mesmo que seja simples.</label><input type="text" id="b-idea" data-brain="idea" value="'+esc(b.idea||'')+'" placeholder="Ex.: vender bolo, fazer unhas, revender roupas" maxlength="120"></div></div>'+
   '<div class="qgrid"><div class="q"><h3>O que você gosta?</h3>'+bchips(LIKES,b.likes,'likes')+'<form class="form-row" data-form="brainadd" data-key="likes"><input type="text" id="ba-likes" placeholder="Outro assunto" aria-label="Outro assunto" maxlength="40"><button class="btn ghost sm">Adicionar</button></form></div>'+
   '<div class="q"><h3>O que você faz bem?</h3>'+bchips(SKILLSB,b.skills,'skills')+'<form class="form-row" data-form="brainadd" data-key="skills"><input type="text" id="ba-skills" placeholder="Outra coisa" aria-label="Outra coisa" maxlength="40"><button class="btn ghost sm">Adicionar</button></form></div>'+
   '<div class="q"><h3>Quanto dá para investir?</h3>'+bchips(MONEYB,b.money,'money',true)+'<h3 style="margin-top:16px">Quanto tempo por semana?</h3>'+bchips(TIMEB,b.time,'time',true)+'</div>'+
   '<div class="q"><h3>Para quem você quer vender?</h3>'+bchips(WHOB,b.who,'who')+'</div>'+
   '<div class="q"><h3>Como você gosta de trabalhar?</h3>'+bchips(WORKB,b.work,'work')+'</div>'+
   '<div class="q"><div class="field"><label for="b-extra">Quer contar mais?</label><textarea class="sm" id="b-extra" data-brain="extra" placeholder="Ex.: gosto de vender, mas não quero aparecer nos vídeos.">'+esc(b.extra)+'</textarea></div></div></div>'+
   '<div class="row" style="margin:16px 0"><button class="btn" data-act="brainrun"'+dis()+'>'+btnBusy('brain','Ver ideias de negócio','Pensando...')+'</button></div>';
  if(ui.brainRes.length)h+='<section><div class="cards">'+ui.brainRes.map(function(r,i){return bidea(r,'<button class="btn sm" data-act="brainmk" data-i="'+i+'">Quero esse</button><button class="btn ghost sm" data-act="brainsave" data-i="'+i+'">Guardar</button><button class="x" data-act="braindrop" data-i="'+i+'" aria-label="Descartar">×</button>')}).join('')+'</div></section>';
  if(b.saved.length)h+='<section class="section"><h2>Guardadas ('+b.saved.length+')</h2><div class="cards">'+b.saved.map(function(r,i){return bidea(r,'<button class="btn sm" data-act="savedmk" data-i="'+i+'">Quero esse</button><button class="btn ghost sm" data-act="saveddel" data-i="'+i+'">Apagar</button>')}).join('')+'</div></section>';
  return h;
}
function startBiz(r){
  var empty=!S.brand.product&&!S.posts.length;
  if(empty){S.brand.name=(/^(Novo negócio|Meu negócio)$/.test(S.brand.name||'')||!S.brand.name)?r.name:S.brand.name;S.brand.product=r.pitch}
  else createBiz(r.name,r.pitch,'start');
  var c0=S.journey.cards[0];if(c0&&!c0.text)c0.text=r.pitch;
  if(r.steps&&r.steps.length)S.journey.cards.push({id:uid(),title:'Primeiros passos',hint:'Para testar a ideia.',ph:'',text:r.steps.slice(0,4).join('\n'),custom:true});
  save();
  ui.view='jornada';ui.jOpen=null;ui.msg=empty?'Pronto. Comecei a Jornada de '+r.name+' para você.':'Criei o negócio '+r.name+'. Já deixei a Jornada dele começada.';
}
async function brainRun(){
  var b=S.brain;
  if(!b.likes.length&&!b.skills.length&&!b.extra){ui.msg='Escolha pelo menos uma coisa que você gosta ou sabe fazer.';render();return}
  ui.busy='brain';ui.msg='';render();var out=[];
  if(SAMPLE){
    try{
      var r=await SAMPLE.json('Uma pessoa quer abrir um negócio no Brasil e não sabe com o quê. Ela gosta de: '+(b.likes.join(', ')||'não disse')+'. Sabe fazer bem: '+(b.skills.join(', ')||'não disse')+'.'+bextra(b)+' Dinheiro para investir: '+(b.money||'não disse')+'. Tempo por semana: '+(b.time||'não disse')+'.'+(b.extra?' Ela contou: '+b.extra:'')+'\n\n'+(b.idea?'Ela já pensou em: "'+b.idea+'". Sugira 2 versões diferentes e mais interessantes dessa ideia (um jeito de se destacar, um nicho dentro dela) e mais 3 ideias criativas que ela provavelmente não pensaria sozinha. ':'Sugira 5 ideias de negócio. ')+'Todas realistas para quem está começando e nada genéricas: evite loja de roupas, brigadeiro, revenda e dropshipping. Pelo menos duas bem criativas, com um ângulo original. Nada que precise de loja física ou muito dinheiro se ela tem pouco. Responda só com um array JSON de objetos: {"name":"nome curto do negócio","pitch":"1 ou 2 frases do que é e para quem vende","why":"por que combina com ela, 1 frase","cost":"quanto custa começar, em reais, em poucas palavras","steps":["3 primeiros passos para testar a ideia, curtos"]}. '+STYLE,{cache:false});
      if(Array.isArray(r))r.forEach(function(x){if(x&&x.name&&x.pitch)out.push({name:String(x.name),pitch:String(x.pitch),why:String(x.why||''),cost:String(x.cost||''),steps:Array.isArray(x.steps)?x.steps.map(String).slice(0,4):[]})});
    }catch(e){ui.msg=errMsg(e)}
  }
  if(!out.length){
    out=[{name:'Bolos no pote por encomenda',pitch:'Sobremesas individuais para presente e aniversário, feitas só quando alguém pede.',why:'',cost:'a partir de R$ 150',steps:['Testar 2 sabores','Fotografar bem','Vender para 5 conhecidos']},{name:'Semijoias e acessórios',pitch:'Peças delicadas vendidas pelo Instagram, para presente e para o dia a dia.',why:'',cost:'a partir de R$ 300',steps:['Escolher 5 peças para começar','Pedir opinião de 5 amigas','Fazer o primeiro post']},{name:'Doces por encomenda',pitch:'Caixinhas de doces para aniversário e presente, feitas só quando alguém pede.',why:'',cost:'a partir de R$ 200',steps:['Testar 2 receitas','Fotografar bem','Vender para 5 conhecidos']},{name:'Artes e adesivos personalizados',pitch:'Desenhos, adesivos e papelaria com o seu estilo.',why:'',cost:'a partir de R$ 150',steps:['Criar 10 desenhos','Mandar imprimir uma amostra','Mostrar nos Stories']}];
    if(!ui.msg)ui.msg='Por enquanto são ideias de exemplo. A IA entra na próxima fase.';
  }
  ui.brainRes=out;ui.busy=null;render();
}
async function brainOne(i){
  var cur=ui.brainRes[i];if(!cur||cur.loading)return;
  ui.brainRej=(ui.brainRej||[]).concat([cur.name]);ui.brainRes[i]={loading:true};render();
  var b=S.brain,r=null;
  if(SAMPLE){
    try{
      var avoid=ui.brainRes.filter(function(x){return x&&x.name}).map(function(x){return x.name}).concat(ui.brainRej).join('; ');
      var o=await SAMPLE.json('Uma pessoa quer abrir um negócio no Brasil. Ela gosta de: '+(b.likes.join(', ')||'não disse')+'. Sabe fazer bem: '+(b.skills.join(', ')||'não disse')+'.'+bextra(b)+' Dinheiro: '+(b.money||'não disse')+'. Tempo por semana: '+(b.time||'não disse')+'.'+(b.idea?' Ela já pensou em: '+b.idea+'.':'')+(b.extra?' Ela contou: '+b.extra:'')+'\n\nSugira UMA ideia de negócio nova, criativa e fora do óbvio, diferente destas: '+avoid+'. Responda só com um objeto JSON: {"name":"nome curto","pitch":"1 ou 2 frases","why":"por que combina com ela","cost":"quanto custa começar","steps":["3 primeiros passos curtos"]}. '+STYLE,{cache:false});
      if(o&&o.name&&o.pitch)r={name:String(o.name),pitch:String(o.pitch),why:String(o.why||''),cost:String(o.cost||''),steps:Array.isArray(o.steps)?o.steps.map(String).slice(0,4):[]};
    }catch(e){}
  }
  var ix=ui.brainRes.findIndex(function(x){return x&&x.loading});if(ix<0)return;
  if(r)ui.brainRes[ix]=r;else{ui.brainRes.splice(ix,1);ui.msg='Não achei outra agora. Clique em Ver ideias de negócio de novo.'}
  if(S&&!ui.busy)render();
}
function vPerfil(){
  return head('Perfil e conta','')+noticeHTML()+perfilConta();
}
function wantBlock(key,title,presets,ph){
  var sel=S.brand.q[key],all=presets.concat(sel.filter(function(x){return presets.indexOf(x)<0}));
  return '<div class="q"><h3>'+title+'</h3>'+chips(all,sel,'tog',key)+'<form class="form-row" data-form="wantadd" data-key="'+key+'"><input type="text" id="add-'+key+'" placeholder="'+esc(ph)+'" aria-label="'+esc(title)+'" maxlength="40"><button class="btn ghost sm">Adicionar</button></form></div>';
}
function perfilMarca(){
  var b=S.brand,q=b.q;
  var allTopics=TOPICS.concat(b.pillars.filter(function(p){return TOPICS.indexOf(p)<0}));
  var answered=[(q.ages.length||b.audience)?1:0,b.pillars.length?1:0,q.tones.length?1:0,q.comfort.length?1:0,q.goals.length?1:0,q.time?1:0].reduce(function(a,c){return a+c},0);
  return '<div class="row" style="margin-bottom:14px"><span class="muted" style="font-weight:700">Fase do negócio</span><button type="button" class="pill" data-act="setmode" data-val="start" aria-pressed="'+(S.mode==='start')+'">Estou começando</button><button type="button" class="pill" data-act="setmode" data-val="have" aria-pressed="'+(S.mode!=='start')+'">Já tenho negócio</button></div><div class="grid2"><div class="field"><label for="b-name">Nome da marca</label><input type="text" id="b-name" data-brand="name" value="'+esc(b.name)+'"></div>'+
  '<div class="field"><label for="b-product">O que você vende ou faz</label><input type="text" id="b-product" data-brand="product" value="'+esc(b.product)+'"></div>'+
  '<div class="field"><label for="b-ig">Instagram da marca</label><input type="text" id="b-ig" data-brand="ig" value="'+(b.ig?'@'+esc(b.ig):'')+'" placeholder="@suamarca"><small>'+igLink(b.ig)+'</small></div><div class="field"><label for="b-igp">Seu Instagram pessoal (opcional)</label><input type="text" id="b-igp" data-brand="igPersonal" value="'+(b.igPersonal?'@'+esc(b.igPersonal):'')+'" placeholder="@voce"><small>'+igLink(b.igPersonal)+'</small></div></div>'+
  '<div class="row" style="margin-top:14px"><span class="muted" style="font-weight:700">Onde você posta</span>'+PLATS.map(function(x){return '<button type="button" class="pill" data-act="togbplat" data-val="'+x+'" aria-pressed="'+(b.platforms.indexOf(x)>=0)+'">'+x+'</button>'}).join('')+'</div>'+
  '<section class="section"><h2>O que você quer nos seus posts</h2><p class="muted">Toque nas opções ou escreva as suas. A IA segue tudo isso.</p><div class="qgrid">'+
  wantBlock('want','Quero mais',WANT,'Ex.: colares, bastidores da embalagem')+
  wantBlock('dont','Não quero',DONT,'Ex.: brincos, falar de desconto')+
  '<div class="q" style="grid-column:1/-1"><div class="field"><label for="d-extra">Mais alguma coisa?</label><textarea class="sm" id="d-extra" data-q="extra" placeholder="Escreva do seu jeito, como se explicasse para uma amiga que vai cuidar do seu Instagram. Ex.: vendo pouco brinco, meu foco são colares.">'+esc(q.extra)+'</textarea></div></div>'+
  '</div></section>'+
  '<section class="section"><h2>Posts por semana</h2><div class="row" style="gap:14px 28px;margin-top:12px">'+
  FUNNEL.map(function(f){return '<div class="stepper"><span>'+f[1]+'</span><button type="button" class="stp" data-act="mixd" data-f="'+f[0]+'" data-d="-1" aria-label="Menos '+f[1]+'">−</button><b>'+(+b.mix[f[0]]||0)+'</b><button type="button" class="stp" data-act="mixd" data-f="'+f[0]+'" data-d="1" aria-label="Mais '+f[1]+'">+</button></div>'}).join('')+'</div>'+
  '<div class="row" style="margin-top:16px"><span class="muted" style="font-weight:700">Dias para postar</span>'+DOWL.map(function(d,i){return '<button type="button" class="pill" data-act="togday" data-val="'+i+'" aria-pressed="'+((b.days||[]).indexOf(i)>=0)+'">'+d+'</button>'}).join('')+'</div><small class="muted">Sem nenhum dia marcado, a Vitrine escolhe pra você.</small></section>'+
  '<section class="section"><h2>Questionário</h2><p class="muted">Opcional. '+answered+' de 6 respondidas.</p><div class="qgrid">'+
  '<div class="q"><h3><i>1</i>Quem é a sua cliente?</h3>'+chips(AGES,q.ages,'tog','ages')+'<div class="field"><input type="text" id="b-aud" data-brand="audience" value="'+esc(b.audience)+'" placeholder="Quer contar mais? Ex.: gosta de peças delicadas" aria-label="Mais sobre a cliente"></div></div>'+
  '<div class="q"><h3><i>2</i>Sobre o que você quer falar?</h3>'+chips(allTopics,b.pillars,'togtopic')+'<form class="form-row" data-form="topic"><input type="text" id="new-topic" placeholder="Outro assunto" aria-label="Outro assunto" maxlength="40"><button class="btn ghost sm">Adicionar</button></form></div>'+
  '<div class="q"><h3><i>3</i>Como você quer soar?</h3>'+chips(TONES,q.tones,'tog','tones')+'</div>'+
  '<div class="q"><h3><i>4</i>Com o que você se sente à vontade?</h3>'+chips(COMFORT,q.comfort,'tog','comfort')+'</div>'+
  '<div class="q"><h3><i>5</i>O que você quer agora?</h3>'+chips(GOALS,q.goals,'tog','goals')+'</div>'+
  '<div class="q"><h3><i>6</i>Quanto tempo você tem por semana?</h3>'+chips(TIMES,q.time?[q.time]:[],'settime')+'</div>'+
  '</div></section>';
}
function perfilConta(){
  var others=IDX.accounts.filter(function(a){return a.id!==IDX.current});
  var ini=(S.profile.name||'?').trim().charAt(0).toUpperCase();
  var cd=S.profile.created?parse(S.profile.created):TODAY;
  var since=pad(cd.getDate())+'/'+pad(cd.getMonth()+1)+'/'+cd.getFullYear();
  var done=S.posts.filter(function(p){return p.status==='postado'}).length;
  return '<div class="acct"><div class="av">'+esc(ini)+'</div><div><h2>'+esc(S.profile.name)+'</h2><div class="muted">'+esc(S.brand.name||'Minha marca')+(S.brand.ig?' · @'+esc(S.brand.ig):'')+'</div><div class="stats3"><span><b>'+S.posts.length+'</b> posts</span><span><b>'+done+'</b> postados</span><span><b>'+S.ideas.length+'</b> ideias guardadas</span><span><b>'+S.inspirations.length+'</b> inspirações</span></div><div class="muted" style="font-size:13px;margin-top:6px">Conta criada em '+since+'</div></div></div>'+
  '<div class="grid2" style="max-width:680px;margin-top:18px"><div class="field"><label for="a-name">Seu nome</label><input type="text" id="a-name" data-prof="name" value="'+esc(S.profile.name)+'"></div><div class="field"><label for="a-mail">E-mail</label><input type="email" id="a-mail" data-prof="email" value="'+esc(S.profile.email)+'"></div></div>'+
  '<section class="section"><h2>Cor da conta</h2><div style="margin-top:12px">'+swatches(S.profile.hue,'hue')+'</div></section>'+
  '<section class="section"><h2>Levar para outro aparelho</h2><p class="muted">A Vitrine guarda tudo neste navegador. Para usar em outro aparelho, baixe seus dados aqui e coloque lá. Fotos e vídeos não vão junto.</p><div class="row" style="margin-top:12px"><button class="btn" data-act="export">Baixar meus dados</button><label class="btn ghost" for="imp-file" style="cursor:pointer">Colocar dados de outro aparelho</label><input type="file" id="imp-file" class="vh" accept=".json,application/json"></div></section>'+
  '<section class="section"><h2>Outros negócios e contas</h2><div class="accs" style="margin-top:12px;max-width:440px">'+
   others.map(function(a){return '<button class="acc" data-act="switch" data-id="'+a.id+'"><span class="av" style="width:32px;height:32px;font-size:14px">'+esc((a.name||'?').charAt(0).toUpperCase())+'</span><span><b>'+esc(a.brand||'Minha marca')+'</b><br><span class="muted" style="font-size:14px">'+esc(a.name)+'</span></span></button>'}).join('')+
   '<div class="row"><button class="btn ghost" data-act="newacct">Criar outra conta</button><button class="btn ghost" data-act="signout">Sair</button></div></div></section>'+
  '<section class="section"><h2>Seus dados</h2><p class="muted">Tudo fica salvo neste navegador. Login com senha e acesso de qualquer aparelho vêm na próxima etapa.</p><div style="margin-top:12px"><button class="btn danger" data-act="reset">Apagar esta conta</button></div></section>';
}
function vWelcome(){
  var h='<div class="welcome"><div class="wintro">'+logoHTML(true)+'<h1>Seu negócio e seu marketing, no mesmo lugar.</h1><p class="lead">Organize a semana de posts, as vendas e as ideias do seu negócio. A Vitrine aprende com o que você conta sobre a sua marca.</p><ul class="perks"><li><b>Começando do zero?</b><span>Um caminho com o que fazer primeiro, e um brainstorm se você ainda não sabe o que vender.</span></li><li><b>Marketing que não para</b><span>Ideias de post, roteiros, calendário e galeria, sempre com a cara da sua marca.</span></li><li><b>Contas sem susto</b><span>Preço certo, lucro de verdade e meta do mês, explicados em palavras simples.</span></li></ul></div><div class="card">'+noticeHTML();
  if(IDX.accounts.length&&!ui.guest){
    h+='<h2>Entrar</h2><div class="accs">'+IDX.accounts.map(function(a){return '<button class="acc" data-act="switch" data-id="'+a.id+'"><span class="av">'+esc((a.brand||a.name||'?').charAt(0).toUpperCase())+'</span><span><b>'+esc(a.brand||'Minha marca')+'</b><small>'+esc(a.name)+'</small></span></button>'}).join('')+'</div><button class="btn ghost" data-act="guest">Criar uma conta nova</button>';
  } else {
    h+='<h2>Criar minha conta</h2><form data-form="signup" class="signup"><div class="field"><label for="s-name">Seu nome</label><input type="text" id="s-name" maxlength="60" autocomplete="name"></div><div class="field"><label for="s-mail">E-mail</label><input type="email" id="s-mail" autocomplete="email"></div><div class="grid2"><div class="field"><label for="s-brand">Nome do negócio</label><input type="text" id="s-brand" maxlength="60" placeholder="Se já tiver"></div><div class="field"><label for="s-prod">O que você vende ou faz</label><input type="text" id="s-prod" maxlength="80" placeholder="Ex.: semijoias, bolos"></div></div><div class="field"><label>Fase do negócio</label><div class="pills"><button type="button" class="pill" data-act="signmode" data-val="start" aria-pressed="'+(ui.signMode==='start')+'">Estou começando</button><button type="button" class="pill" data-act="signmode" data-val="have" aria-pressed="'+(ui.signMode!=='start')+'">Já tenho negócio</button></div></div><div class="field"><label>Cor da sua conta</label>'+swatches(ui.signHue,'signhue')+'</div>'+(ui.err?'<span class="err">'+esc(ui.err)+'</span>':'')+'<button class="btn">Começar</button><button type="button" class="btn ghost" data-act="signbrain">Ainda não sei que negócio criar</button></form>'+(IDX.accounts.length?'<button class="btn ghost" data-act="unguest">Voltar</button>':'');
  }
  return h+'<div class="wfoot"><button type="button" class="tlink" data-act="demo">Ver como fica com dados de exemplo</button><label class="tlink" for="imp-w">Colocar dados de outro aparelho</label><input type="file" id="imp-w" class="vh" accept=".json,application/json"></div><p class="hintl">Por enquanto sua conta fica salva neste navegador. Login com senha vem na próxima fase.</p></div></div>';
}
function modalHTML(){
  if(ui.light){
    var L=ui.light;
    if(L&&L.src)return '<div class="veil" data-act="unlight"><div class="light">'+(L.video?'<video src="'+esc(L.src)+'" controls autoplay playsinline></video>':'<img src="'+esc(L.src)+'" alt="'+esc(L.text)+'">')+'<div class="row" style="justify-content:space-between;padding:0 6px 6px"><span><b>'+esc(L.kind)+'</b><br>'+esc(L.text)+'</span><button class="btn ghost sm" data-act="unlight">Fechar</button></div></div></div>';
  }
  var m=ui.modal;if(!m)return '';var p=m.post;
  function opts(list,val,blank){return (blank?'<option value="">Nenhum</option>':'')+list.map(function(x){var v=Array.isArray(x)?x[0]:x,l=Array.isArray(x)?x[1]:x;return '<option value="'+esc(v)+'"'+(v===val?' selected':'')+'>'+esc(l)+'</option>'}).join('')}
  var pill=S.brand.pillars.slice();if(p.pillar&&pill.indexOf(p.pillar)<0)pill.push(p.pillar);
  var plat=S.brand.platforms.slice();if(p.platform&&plat.indexOf(p.platform)<0)plat.push(p.platform);
  return '<div class="veil" data-act="veil"><form class="modal" data-form="post" role="dialog" aria-modal="true" aria-label="Post"><h2>'+(m.isNew?'Novo post':'Editar post')+'</h2>'+
  '<div class="field"><label for="p-title">Título do post</label><input type="text" id="p-title" value="'+esc(p.title)+'" maxlength="140">'+(m.err?'<span class="err">Escreva um título para salvar.</span>':'')+'</div>'+
  '<div class="grid2"><div class="field"><label for="p-date">Dia</label><input type="date" id="p-date" value="'+esc(p.date)+'"></div><div class="field"><label for="p-status">Etapa</label><select id="p-status">'+opts(STATUS.map(function(s){return [s[0],s[1]]}),p.status)+'</select></div>'+
  '<div class="field"><label for="p-format">Formato</label><select id="p-format">'+opts(FORMATS,p.format)+'</select></div><div class="field"><label for="p-funnel">Objetivo</label><select id="p-funnel">'+opts(FUNNEL,p.funnel)+'</select></div>'+
  '<div class="field"><label for="p-pillar">Assunto</label><select id="p-pillar">'+opts(pill,p.pillar,true)+'</select></div></div><div class="field"><label>Postar em</label><div class="pills">'+PLATS.map(function(x){return '<label class="pill chk"><input type="checkbox" data-plat value="'+x+'"'+((p.plats||[]).indexOf(x)>=0?' checked':'')+'>'+x+'</label>'}).join('')+'</div></div>'+
  '<div class="field"><label for="p-notes">Anotações</label><input type="text" id="p-notes" value="'+esc(p.notes)+'" maxlength="200"></div>'+
  '<div class="row"><button class="btn">Salvar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button>'+(m.isNew?'':'<button type="button" class="btn ghost" data-act="toscript" data-id="'+p.id+'">Abrir post</button>')+(m.isNew?'':'<button type="button" class="btn danger" data-act="del" style="margin-left:auto">Apagar post</button>')+'</div></form></div>';
}
function runCounts(){
  var els=document.querySelectorAll('[data-count]');
  if(!els.length||(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  var t0=null;
  function fmt(el,v){return el.dataset.fmt==='brl'?brl(v):String(Math.round(v))}
  function step(ts){
    if(t0===null)t0=ts;var p=Math.min(1,(ts-t0)/800),e=1-Math.pow(1-p,3);
    els.forEach(function(el){el.textContent=fmt(el,(+el.dataset.count)*e)});
    if(p<1)requestAnimationFrame(step);else els.forEach(function(el){el.textContent=fmt(el,+el.dataset.count)});
  }
  requestAnimationFrame(step);
}
function render(){
  if(!S){app.innerHTML=vWelcome();return}
  var v=({inicio:vInicio,fin:vFin,jornada:vJornada,brain:vBrain,ideias:vIdeias,posts:vPosts,calendario:vCal,galeria:vGaleria,inspo:vInspo,perfil:vPerfil}[ui.view]||vInicio)();
  var vk=ui.view+'|'+(ui.view==='fin'?ui.finTab:'')+'|'+IDX.current,enter=vk!==ui.lastVk;ui.lastVk=vk;
  app.innerHTML='<div class="shell">'+topbar()+'<main'+(enter?' class="enter"':'')+' style="--sec:'+secColor()+'">'+v+'</main></div>'+modalHTML();
  if(enter)runCounts();
  if(ui.modal&&ui.modal.focus){var t=document.getElementById('p-title');if(t)t.focus();ui.modal.focus=false}
  var nt0=document.getElementById('new-task');if(nt0&&ui.focusTask){nt0.focus();ui.focusTask=false}
  ensureMedia();
}

/* ---------- ações ---------- */
function openNew(date){ui.modal={post:{id:null,title:'',date:date,format:'Reels',pillar:'',funnel:'atrair',platform:S.brand.platforms[0]||'',status:'ideia',notes:'',plats:defPlats()},isNew:true,focus:true};render()}
function readModal(){
  var g=function(i){return document.getElementById(i).value};
  var pl=Array.prototype.slice.call(document.querySelectorAll('[data-plat]')).filter(function(x){return x.checked}).map(function(x){return x.value});
  return {title:g('p-title').trim(),date:g('p-date')||TODAY_ISO,status:g('p-status'),format:g('p-format'),funnel:g('p-funnel'),pillar:g('p-pillar'),plats:pl,platform:pl.join(' e '),notes:g('p-notes')};
}
function getPost(id){return S.posts.filter(function(p){return p.id===id})[0]}
function captureScript(){
  if(!S)return;
  var t=document.getElementById('r-script');if(t){var p=getPost(t.dataset.id);if(p&&p.script!==t.value){p.script=t.value;save()}}
  var cap=document.getElementById('r-cap');if(cap){var cq=getPost(cap.dataset.id);if(cq&&(cq.caption||'')!==cap.value){cq.caption=cap.value;save()}}
  var b=document.getElementById('e-brief');if(b){var q=getPost(b.dataset.id);if(q&&q.brief!==b.value){q.brief=b.value;save()}}
}
async function startFromIdea(it,key,date){
  ui.busy=key;ui.msg='';render();
  var p=addPost({title:it.title,idea:it.idea,audio:it.audio,plats:it.plats,date:date||autoDay(it.funnel),format:it.format,pillar:it.pillar,funnel:it.funnel,status:'ideia'});
  save();
  p.script=await genScript(p);p.status='roteiro';await fillCaption(p);save();
  ui.busy=null;if(!ui.msg)ui.msg='Roteiro criado. Ele já está na aba Posts.';render();
}
async function doGen(){ui.busy='gen';ui.msg='';render();try{ui.gen=await genIdeas()}catch(e){ui.msg='Não consegui gerar ideias agora. Tente de novo.'}ui.busy=null;render()}
async function replaceIdea(key,funnel,day){
  var out=[];
  try{out=await genIdeas([funnel])}catch(e){}
  var ix=ui.gen.findIndex(function(x){return x.key===key});if(ix<0)return;
  if(out.length){var it=out[0];it.funnel=funnel;if(day&&!postsOn(day).length)it.day=day;ui.gen[ix]=it}
  else{ui.gen.splice(ix,1);ui.msg='Não achei outra ideia desse tipo agora. Tente Gerar ideias de novo.'}
  if(S&&!ui.busy)render();
}
async function fillWeek(futureOnly){
  var ws=weekStart(),days=[];
  for(var i=0;i<7;i++){var k=iso(addDays(ws,i));if(!postsOn(k).length&&(!futureOnly||k>=TODAY_ISO))days.push(k)}
  var wp=weekPosts(),need=[];
  FUNNEL.forEach(function(f){var have=wp.filter(function(p){return p.funnel===f[0]}).length;for(var n=have;n<(+S.brand.mix[f[0]]||0);n++)need.push(f[0])});
  var pref=days.filter(okDay),pool=(pref.length&&pref.length>=need.length)?pref:days;
  var cand=pool.filter(function(k){return k>=TODAY_ISO}).concat(pool.filter(function(k){return k<TODAY_ISO}));
  need=need.slice(0,cand.length);
  if(!need.length)return 0;
  var bank=S.ideas.slice(),picks=need.map(function(f){var ix=bank.findIndex(function(b){return b.funnel===f});return ix>=0?bank.splice(ix,1)[0]:null});
  if(picks.some(function(p){return !p})){
    var gen=await genIdeas();
    picks=picks.map(function(p,n){if(p)return p;var gi=gen.findIndex(function(g){return g.funnel===need[n]});if(gi<0)gi=0;return gen.splice(gi,1)[0]||null});
  }
  var step=cand.length/need.length,made=0;
  picks.forEach(function(it,n){
    if(!it)return;
    var day=cand[Math.min(cand.length-1,Math.floor(n*step))];
    if(postsOn(day).length)day=cand.filter(function(k){return !postsOn(k).length})[0];
    if(!day)return;
    addPost({title:it.title,idea:it.idea,audio:it.audio,plats:it.plats,date:day,format:it.format,pillar:it.pillar,funnel:it.funnel,status:'ideia'});
    S.ideas=S.ideas.filter(function(b){return b.id!==it.id});made++;
  });
  save();return made;
}
async function doSurprise(){
  ui.busy='surprise';ui.msg='';render();
  try{
    var sP=S.posts.slice(),sI=S.ideas.slice(),made=await fillWeek(false);
    if(made)softDelete(made+' posts na agenda. Não gostou?',function(){S.posts=sP;S.ideas=sI;save()});else ui.msg='Sua semana já está com o mix completo.';
  }catch(e){ui.msg='Não consegui montar a semana agora. Tente de novo.'}
  ui.busy=null;render();
}
async function doPlan(from,n){
  ui.planOpen=false;ui.busy='plan';ui.msg='';render();
  var sP=S.posts.slice(),sI=S.ideas.slice(),made=0,w0=ui.week;
  try{for(var w=from;w<from+n;w++){ui.week=w;made+=await fillWeek(true)}}catch(e){ui.msg='Não consegui montar tudo agora. Tente de novo.'}
  ui.week=w0;ui.busy=null;
  if(made)softDelete(made+' posts na agenda. Não gostou?',function(){S.posts=sP;S.ideas=sI;save()});
  else if(!ui.msg)ui.msg='Essas semanas já estão completas.';
  render();
}
async function galSuggest(){
  var items=ui.galSel.map(function(id){return S.gallery.filter(function(g){return g.id===id})[0]}).filter(Boolean).slice(0,6);
  if(!items.length)return;
  ui.busy='galsug';ui.msg='';render();
  var out=[];
  if(SAMPLE){
    try{
      var imgs=[],photoNums=[],lim=await SAMPLE.limits();
      if(lim&&lim.images){for(var i=0;i<items.length;i++){if(items[i].type==='image'){var b=await mget(items[i].id),sm=b?await shrink(b,1024):null;if(sm){imgs.push(sm);photoNums.push(i+1)}}}}
      var lst=await SAMPLE.json(ctx()+'\n\nA dona da marca escolheu estes arquivos da galeria: '+items.map(function(it,i){return (i+1)+' ('+(it.type==='video'?'vídeo':'foto')+', arquivo '+it.name+')'}).join('; ')+'.'+(imgs.length?' As imagens anexadas são, nesta ordem, as fotos de número '+photoNums.join(', ')+'. Olhe o que aparece nelas (peça, cores, cenário, luz).':'')+'\n\nSugira de 2 a 4 posts diferentes que dê para fazer com esses arquivos, usando todos ou só alguns, e fugindo do óbvio. Responda só com um array JSON de objetos neste formato: {"title":"título curto do post","format":"Reels, Carrossel, Stories ou Foto","funnel":"atrair, conectar ou vender","idea":"1 ou 2 frases dizendo como montar o post com esses arquivos","files":[números dos arquivos usados, começando em 1],"caption":"uma legenda pronta, com emojis"}. '+STYLE,{images:imgs,cache:false});
      if(Array.isArray(lst))lst.forEach(function(x){
        if(!x||typeof x.title!=='string'||!x.title.trim())return;
        var fl=(Array.isArray(x.files)?x.files:[]).map(function(n){return items[(+n)-1]}).filter(Boolean).map(function(it){return it.id});
        var nid=normIdea(x);nid.files=fl.length?fl:items.map(function(it){return it.id});nid.caption=String(x.caption||'').trim();out.push(nid);
      });
    }catch(e){ui.msg=errMsg(e)}
  }
  if(!out.length){
    var ph=items.filter(function(it){return it.type==='image'}),vd=items.filter(function(it){return it.type==='video'});
    var ids=function(a){return a.map(function(it){return it.id})};
    if(ph.length>1)out.push({id:uid(),title:'Carrossel com as fotos escolhidas',idea:'Coloque as fotos na ordem que conta uma pequena história e escreva uma legenda curta.',format:'Carrossel',funnel:'atrair',plats:defPlats(),pillar:'',files:ids(ph),caption:''});
    if(ph.length===1)out.push({id:uid(),title:'Foto da galeria com legenda curta',idea:'Poste a foto sozinha, com uma legenda que conte por que essa peça é especial.',format:'Foto',funnel:'atrair',plats:defPlats(),pillar:'',files:ids(ph),caption:''});
    vd.forEach(function(v){out.push({id:uid(),title:'Reels com o vídeo '+v.name.replace(/\.[^.]+$/,''),idea:'Use o vídeo como está, com uma frase no começo e uma chamada no final.',format:'Reels',funnel:'conectar',plats:defPlats(),pillar:'',files:[v.id],caption:''})});
    if(!ui.msg)ui.msg='Por enquanto fiz sugestões simples. A IA entra na próxima fase.';
  }
  ui.galSug=out;ui.busy=null;render();
}
function galMakePost(sg){
  var sel=ui.galSel.map(function(id){return S.gallery.filter(function(g){return g.id===id})[0]}).filter(Boolean);
  var files=sg?sg.files.map(function(id){return S.gallery.filter(function(g){return g.id===id})[0]}).filter(Boolean):sel;
  if(!files.length)return;
  var nph=files.filter(function(f){return f.type==='image'}).length;
  var fm=sg?sg.format:(files.some(function(f){return f.type==='video'})?'Reels':nph>1?'Carrossel':'Foto');
  var fu=sg?sg.funnel:'atrair',ti=sg?sg.title:'Novo post da galeria',day=autoDay(fu);
  var p=addPost({title:ti,idea:sg?sg.idea:'',date:day,format:fm,funnel:fu,plats:sg?sg.plats:undefined,status:'ideia'});
  p.media=files.map(function(f){return {id:f.id,type:f.type,name:f.name,shared:true}});
  if(sg&&sg.caption)p.caption=sg.caption;
  save();
  if(sg){ui.galSug=ui.galSug.filter(function(x){return x!==sg});ui.msg='Post criado com os arquivos, na agenda para '+fmtDay(day)+'.';render()}
  else{ui.galSel=[];ui.view='posts';ui.filt='todos';ui.selR=p.id;ui.dtOpen=p.id;render();window.scrollTo(0,0)}
}
async function addGallery(files){
  files=Array.prototype.slice.call(files||[]);if(!files.length)return;
  ui.busy='gal';ui.msg='Guardando...';render();
  var added=[],bad=0;
  for(var i=0;i<files.length;i++){
    var f=files[i],isV=/^video\//.test(f.type),isI=/^image\//.test(f.type);
    if((!isV&&!isI)||f.size>400*1024*1024){bad++;continue}
    var blob=isI?await prepImage(f):f,id=uid(),ok=await mput(id,blob);
    if(!ok){bad++;continue}
    MURL[id]=URL.createObjectURL(blob);added.push({id:id,type:isV?'video':'image',name:f.name,added:TODAY_ISO});
  }
  S.gallery=added.concat(S.gallery);save();ui.busy=null;
  ui.msg=added.length?(bad?added.length+' guardados, '+bad+' não deu.':''):'Neste navegador não consegui guardar esses arquivos.';
  render();
}
async function addInspFiles(files){
  files=Array.prototype.slice.call(files||[]);if(!files.length)return;
  ui.busy='insp';ui.msg='Guardando...';render();
  var added=[],bad=0;
  for(var i=0;i<files.length;i++){
    var f=files[i],isV=/^video\//.test(f.type),isI=/^image\//.test(f.type);
    if(!isV&&!isI){bad++;continue}
    var blob=isI?await prepImage(f):f,id=uid(),ok=await mput(id,blob),e={id:uid(),kind:'Estilo visual',text:'',note:'',url:'',img:'',media:'',isVideo:isV};
    if(ok){e.media=id;MURL[id]=URL.createObjectURL(blob)}
    else if(isI){e.img=await fileToThumb(f);if(!e.img){bad++;continue}}
    else{bad++;continue}
    added.push(e);
  }
  S.inspirations=added.concat(S.inspirations);
  if(!save()){S.inspirations=S.inspirations.slice(added.length);ui.busy=null;ui.msg='Não coube no espaço do navegador. Tente menos arquivos.';render();return}
  ui.busy=null;ui.msg=added.length?(bad?added.length+' guardados, '+bad+' não deu.':''):'Não consegui guardar esses arquivos.';render();
}

function moveStatus(p,dir){
  var ix=STATUS.map(function(s){return s[0]}).indexOf(p.status)+dir;
  if(ix>=0&&ix<STATUS.length){p.status=STATUS[ix][0];save();return true}return false;
}
function fileToThumb(file){
  return new Promise(function(res){
    var isVid=/^video\//.test(file.type),url=URL.createObjectURL(file);
    function done(img){try{URL.revokeObjectURL(url)}catch(e){}res(img)}
    function draw(src,w,h){
      if(!w||!h)return '';
      var s=Math.min(1,900/Math.max(w,h)),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));
      try{c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c.toDataURL('image/jpeg',0.72)}catch(e){return ''}
    }
    if(isVid){
      var v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
      var tm=setTimeout(function(){done('')},9000);
      v.onloadeddata=function(){try{v.currentTime=Math.min(1,(v.duration||2)/2)}catch(e){clearTimeout(tm);done('')}};
      v.onseeked=function(){clearTimeout(tm);done(draw(v,v.videoWidth,v.videoHeight))};
      v.onerror=function(){clearTimeout(tm);done('')};
      v.src=url;
    } else {
      var im=new Image();
      im.onload=function(){done(draw(im,im.naturalWidth,im.naturalHeight))};
      im.onerror=function(){done('')};
      im.src=url;
    }
  });
}
async function addInsp(form){
  var g=function(n){var e=form.elements[n];return e?String(e.value||'').trim():''};
  var kind=form.dataset.kind,text=g('text'),note=g('note'),url=g('url'),okurl=/^https:\/\//.test(url)?url:'';
  var fe=form.elements['file'],files=fe&&fe.files?Array.prototype.slice.call(fe.files):[];
  if(!text&&!note&&!url&&!files.length){ui.msg='Preencha algum campo ou suba uma foto ou vídeo.';render();return}
  var btn=form.querySelector('button');if(btn){btn.disabled=true;btn.textContent='Guardando...'}
  var entries=[],msg='';
  function base(f){return {id:uid(),kind:kind,text:text||note||url||(f?f.name:''),note:text?note:'',url:okurl,img:'',media:'',isVideo:false}}
  if(!files.length)entries.push(base(null));
  for(var i=0;i<files.length;i++){
    var f=files[i],isV=/^video\//.test(f.type);
    if(!isV&&!/^image\//.test(f.type)){msg='Alguns arquivos não eram foto nem vídeo.';continue}
    var e=base(f);e.isVideo=isV;
    var blob=isV?f:await prepImage(f),id=uid(),ok=await mput(id,blob);
    if(ok){e.media=id;MURL[id]=URL.createObjectURL(blob)}
    else if(!isV){e.img=await fileToThumb(f);e.isVideo=false;if(!e.img){msg='Não consegui ler um dos arquivos.';continue}}
    else{msg='Neste navegador não consigo guardar vídeos.';continue}
    entries.push(e);
  }
  if(!entries.length){ui.msg=msg||'Não guardei nada.';render();return}
  S.inspirations=entries.concat(S.inspirations);
  if(!save()){S.inspirations=S.inspirations.slice(entries.length);ui.msg='Não coube no espaço do navegador. Tente menos arquivos.';render();return}
  ui.msg=msg;
  render();
}
async function addMedia(pid,files){
  var p=getPost(pid);if(!p||!files||!files.length)return;
  p.media=p.media||[];
  var bad=0,added=0;
  ui.busy='upl';ui.dtOpen=pid;ui.msg='Guardando arquivos...';render();
  for(var i=0;i<files.length;i++){
    var f=files[i],isV=/^video\//.test(f.type),isI=/^image\//.test(f.type);
    if((!isV&&!isI)||f.size>400*1024*1024){bad++;continue}
    var blob=isI?await prepImage(f):f,id=uid(),ok=await mput(id,blob);
    if(!ok){bad++;continue}
    MURL[id]=URL.createObjectURL(blob);p.media.push({id:id,type:isV?'video':'image',name:f.name});added++;
  }
  save();ui.busy=null;
  ui.msg=added?(bad?added+' guardados, '+bad+' não deu.':''):'Neste navegador não consegui guardar esses arquivos.';
  render();
}
document.addEventListener('click',function(e){
  var el=e.target.closest('[data-act]');if(!el)return;
  var a=el.dataset.act,id=el.dataset.id;
  if(a==='veil'){if(e.target===el){ui.modal=null;render()}return}
  if(a==='unlight'){if(e.target===el||el.tagName==='BUTTON'){ui.light=null;render()}return}
  if(ui.busy&&el.tagName==='BUTTON'&&a!=='go'&&a!=='hidemsg')return;
  if(a!=='undodel')ui.undo=null;
  captureScript();
  if(a==='go'){ui.view=el.dataset.view;ui.msg='';ui.term=null;render();window.scrollTo(0,0)}
  else if(a==='hidemsg'){ui.msg='';render()}
  else if(a==='undodel'){var uf=ui.undo;ui.undo=null;ui.msg='';if(uf)uf();render()}
  else if(a==='tnote'){ui.openTask=ui.openTask===id?null:id;render()}
  else if(a==='delpost'){delFrom(S.posts,id,'Post apagado.')}
  else if(a==='stback'){var sb=getPost(id);if(sb){moveStatus(sb,-1);render()}}
  else if(a==='delideas'){var rem=S.posts.filter(function(p){return p.status==='ideia'&&!(p.media&&p.media.length)});if(rem.length){var snap=S.posts.slice();S.posts=S.posts.filter(function(p){return rem.indexOf(p)<0});save();softDelete(rem.length+' ideias apagadas.',function(){S.posts=snap;save()});render()}}
  else if(a==='recap'){var rw=weekPosts().filter(function(p){return p.status==='postado'}),rs=sumV(S.money.sales.filter(function(x){return x.date>=iso(weekStart())&&x.date<=iso(addDays(weekStart(),6))}));ui.busy='recap';render();
    (SAMPLE?SAMPLE(ctx()+'\n\nSemana de '+fmtShort(weekStart())+' a '+fmtShort(addDays(weekStart(),6))+'. Posts feitos: '+rw.map(function(p){return p.title+' ('+p.format+', '+funnelLabel(p.funnel)+', '+(p.views||0)+' visualizações)'}).join('; ')+'. Vendas da semana: '+brl(rs)+'.\n\nEscreva um resumo curto da semana para ela, em 4 a 6 frases: o que funcionou, o que não funcionou e 3 sugestões práticas para a próxima semana. Seja honesta, sem inventar números. '+STYLE,{cache:false}).then(function(r){return r.text.trim()}):Promise.reject({})).catch(function(){return recapFallback(rw,rs)}).then(function(t){ui.recap=t;ui.busy=null;if(S&&ui.view==='inicio')render()})}
  else if(a==='recapgen'){ui.genAsk='Considere este resumo da semana e crie ideias a partir do que funcionou: '+String(ui.recap||'').slice(0,500);ui.view='ideias';doGen()}
  else if(a==='chal'){var ch2=CHALS[+el.dataset.n];if(ch2){var dc=autoDay(ch2[2]);addPost({title:ch2[0],idea:ch2[3],date:dc,format:ch2[1],funnel:ch2[2],status:'ideia'});save();ui.msg='Desafio na agenda para '+fmtDay(dc)+'.';render()}}
  else if(a==='fmt'){var fm0=fmts().slice(),fv=el.dataset.val,fx=fm0.indexOf(fv);if(fx>=0){if(fm0.length>1)fm0.splice(fx,1)}else fm0.push(fv);ui.fmts=FORMATS.filter(function(x){return fm0.indexOf(x)>=0});render()}
  else if(a==='idfmt'){var tf=el.dataset.i!==undefined?ui.gen[+el.dataset.i]:S.ideas.filter(function(x){return x.id===id})[0];if(tf&&!tf.loading){tf.format=el.dataset.val;if(el.dataset.i===undefined)save();render()}}
  else if(a==='setfmt'){var sf=getPost(id);if(sf){sf.format=el.dataset.val;save();render()}}
  else if(a==='ideaopen'){ui.ideaOpen=ui.ideaOpen===el.dataset.iid?null:el.dataset.iid;render()}
  else if(a==='dismiss'){S.hint=false;save();render()}
  else if(a==='wk'){var d=+el.dataset.d;ui.week=d===0?0:ui.week+d;render()}
  else if(a==='mo'){var dm=+el.dataset.d;ui.month=dm===0?new Date(TODAY.getFullYear(),TODAY.getMonth(),1):new Date(ui.month.getFullYear(),ui.month.getMonth()+dm,1);render()}
  else if(a==='newpost'){openNew(el.dataset.date)}
  else if(a==='edit'){var p=getPost(id);if(p){ui.modal={post:Object.assign({},p),isNew:false,focus:true};render()}}
  else if(a==='close'){ui.modal=null;render()}
  else if(a==='del'){var dpp=getPost(ui.modal.post.id);ui.modal=null;if(dpp)delFrom(S.posts,dpp.id,'Post apagado.');else render()}
  else if(a==='surprise'){doSurprise()}
  else if(a==='gen'){doGen()}
  else if(a==='dropgen'||a==='savegen'){
    var n0=+el.dataset.i,g=ui.gen[n0];if(!g||g.loading)return;
    ui.rejected.push(g.title);
    if(a==='savegen'){var sv=Object.assign({},g);delete sv.day;S.ideas.unshift(sv);save()}
    var key=uid();ui.gen[n0]={loading:true,funnel:g.funnel,day:g.day,key:key};render();
    replaceIdea(key,g.funnel,g.day);
  }
  else if(a==='likegen'){var n=+el.dataset.i,it=ui.gen[n];if(!it||it.loading)return;var day=it.day&&!postsOn(it.day).length?it.day:autoDay(it.funnel),key2=uid();ui.gen[n]={loading:true,funnel:it.funnel,day:it.day,key:key2};startFromIdea(it,'like'+n,day);replaceIdea(key2,it.funnel,it.day)}
  else if(a==='idplat'){var tgt=el.dataset.i!==undefined?ui.gen[+el.dataset.i]:S.ideas.filter(function(x){return x.id===id})[0];if(tgt&&!tgt.loading){var pl2=(tgt.plats||defPlats()).slice(),pv2=el.dataset.val,px=pl2.indexOf(pv2);if(px>=0){if(pl2.length>1)pl2.splice(px,1)}else pl2.push(pv2);pl2.sort(function(a1,b1){return PLATS.indexOf(a1)-PLATS.indexOf(b1)});tgt.plats=pl2;if(el.dataset.i===undefined)save();render()}}
  else if(a==='signmode'){syncSignup();ui.signMode=el.dataset.val;render();restoreSignup()}
  else if(a==='setmode'){S.mode=el.dataset.val;save();render()}
  else if(a==='smonth'){ui.salesM=el.dataset.m;render()}
  else if(a==='ftab'){ui.finTab=el.dataset.val;ui.term=null;render()}
  else if(a==='term'){ui.term=ui.term===el.dataset.key?null:el.dataset.key;render()}
  else if(a==='star'){var tt=S.tasks.filter(function(x){return x.id===id})[0];if(tt){tt.meta=!tt.meta;save();render()}}
  else if(a==='calcmode'){ui.calc.mode=el.dataset.val;render()}
  else if(a==='calcinc'){ui.calc.inc=!ui.calc.inc;render()}
  else if(a==='calcsave'){saveProduct()}
  else if(a==='calcload'){loadProduct(id)}
  else if(a==='calcnew'){ui.calc=newCalc();render()}
  else if(a==='delprod'){delFrom(S.money.products,id,'Produto apagado.')}
  else if(a==='delsale'){delFrom(S.money.sales,id,'Venda apagada.')}
  else if(a==='delfixed'){delFrom(S.money.fixed,id,'Custo apagado.')}
  else if(a==='postdone'){var pd=getPost(id);if(pd){if(pd.status==='postado'){pd.status=pd.prev&&pd.prev!=='postado'?pd.prev:'pronto'}else{pd.prev=pd.status;pd.status='postado'}save();render()}}
  else if(a==='dumpgo'){var dv=(S.dump||'').trim();if(dv){ui.genAsk='Use estas anotações soltas como ponto de partida: '+dv.slice(0,600);doGen()}}
  else if(a==='learn'){ui.learn=ui.learn===el.dataset.key?null:el.dataset.key;render()}
  else if(a==='cacuse'){var cr=parseNum(ui.calc.adspend),cn=parseNum(ui.calc.adnew);if(cr>0&&cn>0){ui.calc.cac=String(Math.round(cr/cn*100)/100).replace('.',',');render()}}
  else if(a==='delphoto'){ui.calc.photo='';render()}
  else if(a==='galtab'){ui.galTab=el.dataset.val;render()}
  else if(a==='copyc'){var cp=getPost(id);if(cp&&cp.caption){try{navigator.clipboard.writeText(cp.caption).then(function(){ui.msg='Legenda copiada.';render()}).catch(function(){ui.msg='Não consegui copiar. Abra o post e copie de lá.';render()})}catch(x){ui.msg='Não consegui copiar. Abra o post e copie de lá.';render()}}}
  else if(a==='cardhelp'){cardHelp(id)}
  else if(a==='delcard'){delFrom(S.journey.cards,id,'Tópico apagado.')}
  else if(a==='cardsug'){cardSuggest()}
  else if(a==='bizmenu'){ui.bizOpen=!ui.bizOpen;render()}
  else if(a==='delstep'){delFrom(S.journey.steps,id,'Passo apagado.')}
  else if(a==='btog'){var bk=el.dataset.key,bv=el.dataset.val,bi=S.brain[bk].indexOf(bv);if(bi>=0)S.brain[bk].splice(bi,1);else S.brain[bk].push(bv);save();render()}
  else if(a==='bset'){var bk2=el.dataset.key;S.brain[bk2]=S.brain[bk2]===el.dataset.val?'':el.dataset.val;save();render()}
  else if(a==='brainrun'){brainRun()}
  else if(a==='brainmk'){var r0=ui.brainRes[+el.dataset.i];if(r0){startBiz(r0);render();window.scrollTo(0,0)}}
  else if(a==='brainsave'){var r1=ui.brainRes[+el.dataset.i];if(r1){S.brain.saved.unshift(r1);ui.brainRes.splice(+el.dataset.i,1);save();render()}}
  else if(a==='braindrop'){brainOne(+el.dataset.i)}
  else if(a==='savedmk'){var r2=S.brain.saved[+el.dataset.i];if(r2){startBiz(r2);render();window.scrollTo(0,0)}}
  else if(a==='saveddel'){S.brain.saved.splice(+el.dataset.i,1);save();render()}
  else if(a==='signbrain'){syncSignup();var nm=(signDraft['s-name']||'').trim();if(!nm){ui.err='Escreva seu nome para começar.';render();restoreSignup();return}ui.err='';createAccount({name:nm,email:(signDraft['s-mail']||'').trim(),brand:(signDraft['s-brand']||'').trim()||'Novo negócio',product:'',hue:ui.signHue,mode:'start'});signDraft={};ui.guest=false;ui.view='brain';render()}
  else if(a==='planmenu'){ui.planOpen=!ui.planOpen;render()}
  else if(a==='plan'){doPlan(+el.dataset.from,+el.dataset.n)}
  else if(a==='cycle'){var kd=el.dataset.kind,arr=kd==='goal'?S.goals:kd==='step'?S.journey.steps:S.tasks,it0=arr.filter(function(x){return x.id===id})[0];if(it0){var ns={todo:'doing',doing:'done',done:'todo'}[it0.state||'todo'];it0.state=ns;it0.done=ns==='done';ui.pop=ns==='done'?id:null;save();render();ui.pop=null}}
  else if(a==='noop'){}
  else if(a==='agendagen'){var ng=+el.dataset.i,gg2=ui.gen[ng];if(!gg2||gg2.loading)return;var dy=gg2.day&&!postsOn(gg2.day).length?gg2.day:autoDay(gg2.funnel),ky=uid();addPost({title:gg2.title,idea:gg2.idea,audio:gg2.audio,plats:gg2.plats,date:dy,format:gg2.format,pillar:gg2.pillar,funnel:gg2.funnel,status:'ideia'});save();ui.rejected.push(gg2.title);ui.gen[ng]={loading:true,funnel:gg2.funnel,day:gg2.day,key:ky};ui.msg='Na agenda para '+fmtDay(dy)+'.';render();replaceIdea(ky,gg2.funnel,gg2.day)}
  else if(a==='bankagenda'){var bk=S.ideas.filter(function(x){return x.id===id})[0];if(bk){S.ideas=S.ideas.filter(function(x){return x.id!==id});var dy2=autoDay(bk.funnel);addPost({title:bk.title,idea:bk.idea,audio:bk.audio,plats:bk.plats,date:dy2,format:bk.format,pillar:bk.pillar,funnel:bk.funnel,status:'ideia'});save();ui.msg='Na agenda para '+fmtDay(dy2)+'.';render()}}
  else if(a==='galsel'){var gi=ui.galSel.indexOf(id);if(gi>=0)ui.galSel.splice(gi,1);else ui.galSel.push(id);render()}
  else if(a==='galclear'){ui.galSel=[];render()}
  else if(a==='galdel'){ui.galSel=ui.galSel.filter(function(x){return x!==id});delFrom(S.gallery,id,'Arquivo tirado da galeria.')}
  else if(a==='galview'){var gv=S.gallery.filter(function(x){return x.id===id})[0];if(gv){ui.light={src:murl(gv.id),video:gv.type==='video',text:gv.name,kind:'Galeria'};render()}}
  else if(a==='galsug'){galSuggest()}
  else if(a==='galpost'){galMakePost(null)}
  else if(a==='galmk'){galMakePost(ui.galSug[+el.dataset.i])}
  else if(a==='galdrop'){ui.galSug.splice(+el.dataset.i,1);render()}
  else if(a==='gadd'){var gp=getPost(id),gg3=S.gallery.filter(function(x){return x.id===el.dataset.gid})[0];if(gp&&gg3){gp.media=gp.media||[];if(!gp.media.some(function(m){return m.id===gg3.id})){gp.media.push({id:gg3.id,type:gg3.type,name:gg3.name,shared:true});ui.dtOpen=id;save();render()}}}
  else if(a==='mview'){var mp=getPost(id),mm=mp&&mp.media[+el.dataset.i];if(mm){ui.light={src:murl(mm.id),video:mm.type==='video',text:mm.name,kind:mp.title};render()}}
  else if(a==='mmove'){var mp2=getPost(id),mi=+el.dataset.i,md=+el.dataset.d;if(mp2&&mp2.media[mi+md]){var tmp=mp2.media[mi];mp2.media[mi]=mp2.media[mi+md];mp2.media[mi+md]=tmp;save();render()}}
  else if(a==='mdel'){var mp3=getPost(id),mi3=+el.dataset.i;if(mp3&&mp3.media[mi3]){if(!mp3.media[mi3].shared)mdel(mp3.media[mi3].id);mp3.media.splice(mi3,1);save();render()}}
  else if(a==='copycap'){ui.dtOpen=ui.selR;var cta=document.getElementById('r-cap');if(cta){var ct=cta.value;try{navigator.clipboard.writeText(ct).then(function(){ui.msg='Legenda copiada.';render()}).catch(function(){cta.focus();cta.select()})}catch(x){cta.focus();cta.select()}}}
  else if(a==='capscript'){var cp3=getPost(id);if(cp3){var cc=capFromScript(cp3.script);if(cc){cp3.caption=cc;ui.dtOpen=id;save();render()}else{ui.msg='Não achei a legenda no roteiro. Escreva ela no campo.';render()}}}
  else if(a==='likebank'){var bi=S.ideas.filter(function(x){return x.id===id})[0];if(bi){S.ideas=S.ideas.filter(function(x){return x.id!==id});save();startFromIdea(bi,'bank'+id)}}
  else if(a==='delbank'){delFrom(S.ideas,id,'Ideia apagada.')}
  else if(a==='deltask'){delFrom(S.tasks,id,'Tarefa apagada.')}
  else if(a==='deltrend'){delFrom(S.trends,id,'Apagado.')}
  else if(a==='delinsp'){delFrom(S.inspirations,id,'Inspiração apagada.')}
  else if(a==='light'){var li2=S.inspirations.filter(function(x){return x.id===id})[0];if(li2){ui.light={src:li2.media?murl(li2.media):li2.img,video:!!(li2.media&&li2.isVideo),text:li2.text,kind:li2.kind};render()}}
  else if(a==='tog'){var k=el.dataset.key,v=el.dataset.val,arr=S.brand.q[k],ix=arr.indexOf(v);if(ix>=0)arr.splice(ix,1);else arr.push(v);if(k==='tones')S.brand.voice=arr.join(', ');save();render()}
  else if(a==='togtopic'){var tv=el.dataset.val,pi=S.brand.pillars.indexOf(tv);if(pi>=0)S.brand.pillars.splice(pi,1);else S.brand.pillars.push(tv);save();render()}
  else if(a==='settime'){S.brand.q.time=S.brand.q.time===el.dataset.val?'':el.dataset.val;save();render()}
  else if(a==='filt'){ui.filt=el.dataset.val;render()}
  else if(a==='setst'){var st=getPost(id);if(st){st.status=el.dataset.val;save();render()}}
  else if(a==='togplat'){var tp2=getPost(id);if(tp2){tp2.plats=tp2.plats||[];var pv=el.dataset.val,pix=tp2.plats.indexOf(pv);if(pix>=0)tp2.plats.splice(pix,1);else tp2.plats.push(pv);tp2.platform=tp2.plats.join(' e ');save();render()}}
  else if(a==='toscript'){ui.modal=null;ui.view='posts';ui.filt='todos';ui.selR=id;render();window.scrollTo(0,0)}
  else if(a==='jtab'){ui.jtab=el.dataset.val;render()}
  else if(a==='togbplat'){var bv=el.dataset.val,bi2=S.brand.platforms.indexOf(bv);if(bi2>=0){if(S.brand.platforms.length>1)S.brand.platforms.splice(bi2,1)}else S.brand.platforms.push(bv);save();render()}
  else if(a==='mixd'){var mf=el.dataset.f;S.brand.mix[mf]=Math.max(0,Math.min(14,(+S.brand.mix[mf]||0)+(+el.dataset.d)));save();render()}
  else if(a==='togday'){var dv=+el.dataset.val,dd=S.brand.days,di=dd.indexOf(dv);if(di>=0)dd.splice(di,1);else dd.push(dv);save();render()}
  else if(a==='tkind'){var ti=document.getElementById('new-trend');if(ti)ui.tdraft=ti.value;ui.tkind=el.dataset.val;render()}
  else if(a==='selscript'){ui.selR=id;render()}
  else if(a==='mkscript'){
    var sp=getPost(id);if(!sp)return;ui.busy='script'+id;ui.msg='';render();
    genScript(sp).then(async function(t){if(sp.script)sp.prev=sp.script;sp.script=t;if(sp.status==='ideia')sp.status='roteiro';await fillCaption(sp);save();ui.busy=null;render()});
  }
  else if(a==='undo'){var up=getPost(id);if(up&&up.prev){var cur=up.script;up.script=up.prev;up.prev=cur;save();render()}}
  else if(a==='mkbrief'){
    var bp2=getPost(id);if(!bp2)return;ui.busy='brief'+id;ui.msg='';render();
    genBrief(bp2).then(function(t){bp2.brief=t;save();ui.busy=null;render()});
  }
  else if(a==='export'){exportBackup()}
  else if(a==='hue'){S.profile.hue=+el.dataset.h;applyHue(S.profile.hue);save();render()}
  else if(a==='signhue'){syncSignup();ui.signHue=+el.dataset.h;applyHue(ui.signHue);render();restoreSignup()}
  else if(a==='demo'){var dd=makeDemo(TODAY),did=uid();writeBusiness(did,dd);IDX.accounts.push({id:did,name:dd.profile.name,brand:dd.brand.name});saveIdx();openAccount(did);ui.msg='Estes são dados de exemplo da EMMY. Mexa à vontade: dá para apagar a conta em Perfil.';render()}
  else if(a==='guest'){ui.guest=true;render()}
  else if(a==='unguest'){ui.guest=false;ui.err='';render()}
  else if(a==='switch'){if(openAccount(id)){render();window.scrollTo(0,0)}}
  else if(a==='newacct'){S=null;IDX.current=null;saveIdx();ui.guest=true;applyHue(335);render()}
  else if(a==='signout'){S=null;IDX.current=null;saveIdx();ui.guest=false;applyHue(335);render()}
  else if(a==='reset'){
    if(el.dataset.sure){
      S.posts.forEach(dropPostMedia);S.inspirations.forEach(function(x){if(x.media)mdel(x.media)});(S.gallery||[]).forEach(function(g){mdel(g.id)});removeBusiness(IDX.current);
      IDX.accounts=IDX.accounts.filter(function(x){return x.id!==IDX.current});IDX.current=null;saveIdx();S=null;ui.guest=false;applyHue(335);render();
    } else {el.dataset.sure='1';el.textContent='Confirmar: apagar esta conta'}
  }
});
var signDraft={};
function syncSignup(){['s-name','s-mail','s-brand','s-prod'].forEach(function(i){var x=document.getElementById(i);if(x)signDraft[i]=x.value})}
function restoreSignup(){Object.keys(signDraft).forEach(function(i){var x=document.getElementById(i);if(x)x.value=signDraft[i]})}
document.addEventListener('input',function(e){
  var el=e.target;if(!S||!el.dataset||!el.dataset.calc)return;
  var k=el.dataset.calc;if(k==='val')ui.calc.vals[ui.calc.mode]=el.value;else ui.calc[k]=el.value;
  var o=document.getElementById('calc-out');if(o)o.innerHTML=calcOutHTML();
});
document.addEventListener('change',function(e){
  var el=e.target;if(!S||!el.id)return;
  if(el.id==='fin-goal'){S.money.goal=parseNum(el.value);save();render()}
  else if(el.id==='sl-prod'||el.id==='sl-qty'){fillSale()}
  else if(el.id==='c-photo'){addProductPhoto(el.files&&el.files[0])}
  else if(el.id==='b-logo'){addLogo(el.files&&el.files[0])}
  else if(el.dataset.bcolor!==undefined){S.brand.colors=S.brand.colors||['','','',''];S.brand.colors[+el.dataset.bcolor]=el.value;el.classList.remove('unset');save()}
  else if(el.id==='b-style'){S.brand.style=el.value;save()}
  else if(el.dataset.views!==undefined){var pv3=getPost(el.dataset.views);if(pv3){pv3.views=parseNum(el.value);save()}}
  else if(el.dataset.card){var cd=S.journey.cards.filter(function(x){return x.id===el.dataset.card})[0];if(cd){cd.text=el.value;if(cd.id==='o-que'&&el.value.trim()&&!S.brand.product)S.brand.product=el.value.trim().slice(0,80);if(cd.id==='para-quem'&&el.value.trim()&&!S.brand.audience)S.brand.audience=el.value.trim().slice(0,160);save();render()}}
});
document.addEventListener('dragstart',function(e){var ic=e.target.closest&&e.target.closest('.ichip');if(ic&&e.dataTransfer){e.dataTransfer.setData('text/plain','idea:'+ic.dataset.iid);e.dataTransfer.effectAllowed='move';ic.classList.add('dragging');return}var w=e.target.closest&&e.target.closest('.chipw');if(w&&e.dataTransfer){e.dataTransfer.setData('text/plain',w.dataset.pid);e.dataTransfer.effectAllowed='move';w.classList.add('dragging')}});
document.addEventListener('dragend',function(e){var w=e.target.closest&&e.target.closest('.chipw,.ichip');if(w)w.classList.remove('dragging');document.querySelectorAll('.day.over').forEach(function(x){x.classList.remove('over')})});
document.addEventListener('dragover',function(e){var d=e.target.closest&&e.target.closest('.day[data-day]');if(d&&!e.target.closest('.dz')){e.preventDefault();d.classList.add('over')}});
document.addEventListener('dragleave',function(e){var d=e.target.closest&&e.target.closest('.day[data-day]');if(d&&!d.contains(e.relatedTarget))d.classList.remove('over')});
document.addEventListener('drop',function(e){var d=e.target.closest&&e.target.closest('.day[data-day]');if(!d||!S)return;var pid=e.dataTransfer&&e.dataTransfer.getData('text/plain');if(pid&&pid.indexOf('idea:')===0){var ib=S.ideas.filter(function(x){return x.id===pid.slice(5)})[0];if(!ib)return;e.preventDefault();d.classList.remove('over');S.ideas=S.ideas.filter(function(x){return x!==ib});addPost({title:ib.title,idea:ib.idea,audio:ib.audio,plats:ib.plats,date:d.dataset.day,format:ib.format,pillar:ib.pillar,funnel:ib.funnel,status:'ideia'});save();ui.msg='';render();return}var p=pid&&getPost(pid);if(!p)return;e.preventDefault();d.classList.remove('over');if(p.date!==d.dataset.day){p.date=d.dataset.day;save();render()}});
document.addEventListener('dragover',function(e){var t=e.target.closest&&e.target.closest('.tray');if(t){e.preventDefault();t.classList.add('over')}});
document.addEventListener('dragleave',function(e){var t=e.target.closest&&e.target.closest('.tray');if(t&&!t.contains(e.relatedTarget))t.classList.remove('over')});
document.addEventListener('drop',function(e){var t=e.target.closest&&e.target.closest('.tray');if(!t||!S)return;var pid=e.dataTransfer&&e.dataTransfer.getData('text/plain');var p=pid&&pid.indexOf('idea:')!==0&&getPost(pid);if(!p)return;e.preventDefault();t.classList.remove('over');S.posts=S.posts.filter(function(x){return x!==p});S.ideas.unshift({id:uid(),title:p.title,idea:p.idea,audio:p.audio,format:p.format,funnel:p.funnel,plats:p.plats,pillar:p.pillar});save();ui.msg='Ideia guardada.';render()});
document.addEventListener('dragover',function(e){var z=e.target.closest&&e.target.closest('.dz');if(z){e.preventDefault();z.classList.add('over')}});
document.addEventListener('dragleave',function(e){var z=e.target.closest&&e.target.closest('.dz');if(z)z.classList.remove('over')});
document.addEventListener('drop',function(e){var z=e.target.closest&&e.target.closest('.dz');if(!z)return;e.preventDefault();z.classList.remove('over');var fs=e.dataTransfer&&e.dataTransfer.files;if(!fs||!fs.length)return;if(z.dataset.dz==='gal')addGallery(fs);else if(z.dataset.dz==='insp')addInspFiles(fs)});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){if(ui.addTaskDay){ui.addTaskDay=null;render()}else if(ui.light){ui.light=null;render()}else if(ui.modal){ui.modal=null;render()}}
  if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('cell')){e.preventDefault();openNew(e.target.dataset.date)}
});
document.addEventListener('submit',function(e){
  var f=e.target.dataset.form;if(!f)return;e.preventDefault();
  if(f==='signup'){
    syncSignup();
    var name=(signDraft['s-name']||'').trim(),brand=(signDraft['s-brand']||'').trim();
    if(!name){ui.err='Escreva seu nome para começar.';render();restoreSignup();return}
    ui.err='';
    createAccount({name:name,email:(signDraft['s-mail']||'').trim(),brand:brand||'Meu negócio',product:(signDraft['s-prod']||'').trim(),hue:ui.signHue,mode:ui.signMode});
    signDraft={};ui.guest=false;if(ui.signMode==='start')ui.view=(signDraft['s-prod']||'').trim()?'jornada':'brain';render();return;
  }
  if(!S)return;
  if(f==='post'){
    var v=readModal();
    if(!v.title){ui.modal.post=Object.assign(ui.modal.post,v);ui.modal.err=true;ui.modal.focus=true;render();return}
    if(ui.modal.isNew){var np=addPost({title:v.title,date:v.date,format:v.format,pillar:v.pillar,funnel:v.funnel,status:v.status});np.plats=v.plats.length?v.plats:defPlats();np.platform=np.plats.join(' e ');np.notes=v.notes}
    else{var ep=getPost(ui.modal.post.id);if(ep)Object.assign(ep,v)}
    save();ui.modal=null;render();
  }
  else if(f==='idea'){
    var t=document.getElementById('new-idea').value.trim();if(!t)return;
    var mode=(e.submitter&&e.submitter.dataset.mode)||'save';
    var fu=classify(t),fm=guessFormat(t),tg;
    if(mode==='agenda'){var day=autoDay(fu);tg=addPost({title:t,date:day,format:fm,funnel:fu,status:'ideia'});ui.msg='Na agenda para '+fmtDay(day)+'. Em Posts você cria o roteiro.'}
    else{tg={id:uid(),title:t,idea:'',audio:'',format:fm,funnel:fu,plats:defPlats(),pillar:''};S.ideas.unshift(tg);ui.msg='Ideia guardada.'}
    save();render();
    if(SAMPLE){
      SAMPLE.json('Classifique este post de uma marca. Título: '+t+'\nResponda só com um objeto JSON: {"funnel":"atrair, conectar ou vender","format":"Reels, Carrossel, Stories ou Foto"}. atrair = traz gente nova, conectar = cria vínculo com quem já segue, vender = leva à compra.',{modelTier:'quick'}).then(function(r){
        if(r&&['atrair','conectar','vender'].indexOf(r.funnel)>=0)tg.funnel=r.funnel;
        if(r&&FORMATS.indexOf(r.format)>=0)tg.format=r.format;
        save();if(S&&!ui.modal&&!ui.busy&&ui.view==='ideias')render();
      }).catch(function(){});
    }
  }
  else if(f==='task'){var tk=document.getElementById('new-task').value.trim();if(tk)S.tasks.push({id:uid(),text:tk,note:'',done:false,state:'todo'});save();render()}
  else if(f==='trend'){var tr=document.getElementById('new-trend').value.trim();if(!tr)return;S.trends.unshift({id:uid(),text:tr,kind:ui.tkind});ui.tdraft='';save();render()}
  else if(f==='learnq'){var lq=document.getElementById('l-q').value.trim();if(!lq||ui.learnBusy)return;ui.learnQ=lq;
    if(!SAMPLE){ui.learnAns={q:lq,text:'Perguntas livres vão funcionar quando a IA for ligada, na próxima fase. Por enquanto, escolha um dos temas abaixo.'};render();return}
    ui.learnBusy=true;render();
    SAMPLE('Uma adolescente brasileira está começando um negócio'+(S.brand.product?' de '+S.brand.product:'')+' e quer entender: '+lq+'\n\nExplique em português do Brasil, em linguagem simples, como uma amiga que entende do assunto. No máximo 6 frases, com um exemplo de números pequenos se ajudar. Sem markdown, sem listas, sem travessões.',{cache:false}).then(function(r){ui.learnAns={q:lq,text:r.text.trim()}}).catch(function(e){ui.learnAns={q:lq,text:errMsg(e)||'Não consegui responder agora. Tente de novo.'}}).then(function(){ui.learnBusy=false;if(S&&ui.view==='fin')render()});
  }
  else if(f==='card'){var ct=document.getElementById('new-card').value.trim();if(ct)S.journey.cards.push({id:uid(),title:ct,hint:'',ph:'',text:'',custom:true});save();render()}
  else if(f==='sale'){saleSubmit()}
  else if(f==='fixed'){var fn=document.getElementById('fx-name').value.trim(),fv=parseNum(document.getElementById('fx-val').value);if(fn&&fv>0){S.money.fixed.push({id:uid(),name:fn,value:fv});save()}render()}
  else if(f==='newbiz'){var nn=document.getElementById('nb-name').value.trim(),md=(e.submitter&&e.submitter.dataset.mode)||'new';if(md==='new'&&!nn){return}createBiz(nn||'Novo negócio','',md==='brain'?'start':'have');ui.view=md==='brain'?'brain':'inicio';ui.msg='';render();window.scrollTo(0,0)}
  else if(f==='brainadd'){var bk3=e.target.dataset.key,bv3=document.getElementById('ba-'+bk3).value.trim();if(bv3&&S.brain[bk3].indexOf(bv3)<0){S.brain[bk3].push(bv3);save()}render()}
  else if(f==='wantadd'){var wk=e.target.dataset.key,wv=document.getElementById('add-'+wk).value.trim();if(wv&&S.brand.q[wk].indexOf(wv)<0){S.brand.q[wk].push(wv);save()}render()}
  else if(f==='topic'){var tp=document.getElementById('new-topic').value.trim();if(!tp)return;if(S.brand.pillars.indexOf(tp)<0)S.brand.pillars.push(tp);save();render()}
  else if(f==='genask'){ui.genAsk=document.getElementById('g-ask').value.trim();if(!ui.busy)doGen()}
  else if(f==='insp'){addInsp(e.target)}
  else if(f==='ask'){
    var ask=document.getElementById('r-ask').value.trim();if(!ask||ui.busy)return;
    captureScript();
    var rp=getPost(e.target.dataset.id);if(!rp)return;
    ui.busy='refine';ui.msg='';render();
    refineScript(rp,ask).then(function(t){if(t){rp.prev=rp.script;rp.script=t;save()}ui.busy=null;render()});
  }
});
document.addEventListener('change',function(e){
  var el=e.target;
  if(el.id==='gal-files'){addGallery(el.files);return}
  if(el.id==='insp-files'){addInspFiles(el.files);return}
  if(el.id==='p-files'){var pf=el.files;addMedia(el.dataset.id,pf);return}
  if(el.id==='imp-w'||el.id==='imp-file'){var f0=el.files&&el.files[0];if(f0)importBackup(f0);return}
    if(!S)return;
  if(el.dataset.task){
    S.tasks.forEach(function(t){if(t.id===el.dataset.task)t.done=el.checked});save();
    var trw=el.closest('.trow');if(trw)trw.classList.toggle('done',el.checked);
  }
  else if(el.id==='r-cap'){var cp4=getPost(el.dataset.id);if(cp4){cp4.caption=el.value;save()}}
  else if(el.dataset.tasknote){S.tasks.forEach(function(t){if(t.id===el.dataset.tasknote)t.note=el.value});save();var sm=el.parentNode.querySelector('summary');if(sm)sm.textContent=el.value?'Detalhes':'Adicionar detalhes'}
  else if(el.dataset.brand){var k=el.dataset.brand;S.brand[k]=(k==='platforms')?csv(el.value):(k==='ig'||k==='igPersonal')?el.value.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/^@/,'').replace(/[\/?].*$/,'').trim():el.value.trim();save();if(k==='ig'||k==='igPersonal'){el.value=S.brand[k]?'@'+S.brand[k]:'';var sm2=el.parentNode.querySelector('small');if(sm2)sm2.innerHTML=igLink(S.brand[k])}}
  else if(el.dataset.dump){S.dump=el.value;save()}
  else if(el.dataset.brain){S.brain[el.dataset.brain]=el.value.trim();save()}
  else if(el.dataset.q){S.brand.q[el.dataset.q]=el.value.trim();save()}
  else if(el.dataset.prof){S.profile[el.dataset.prof]=el.value.trim();save()}
  else if(el.id==='r-script'){var p=getPost(el.dataset.id);if(p){p.script=el.value;save()}}
  else if(el.id==='e-brief'){var q=getPost(el.dataset.id);if(q){q.brief=el.value;save()}}
});

ui.calc=newCalc();
if(IDX.current){if(!openAccount(IDX.current)){IDX.current=null;saveIdx()}}
render();
setTimeout(gcMedia,4000);
}
