import {activeIds,bosses,heroes} from './content.js'

// The shared path stores only the six seals, in chronological order. A room
// derives art, encounters, passives, dialogue and finale from the same record.
export const seals=[
 {name:'Vida',icon:'heart',color:'#56efad',bonus:'+12 PV'},
 {name:'Memória',icon:'book-open',color:'#8fcaff',bonus:'+8 de MP'},
 {name:'Liberdade',icon:'wind',color:'#ffcf72',bonus:'+2 de força'}
]
const option=(seal,verb,place)=>({seal,verb,place})
const fork=(after,title,caption,story,a,b)=>({after,title,caption,story,options:[a,b]})
export const forks=[
 fork(10,'A voz na armadura','“Ainda dá tempo.” Qual porta abrir?','O elmo de Umbra cai vazio. Na última brasa, ecoa de novo “Ainda dá tempo”. Só uma porta ficará aberta.',
   option(0,'Salvar as mudas','Estufa do Céu'),option(1,'Decifrar o diário','Arquivo Azul')),
 fork(13,'O último barco','Uma viagem. Mensageiros ou comida?','Há um barco e a maré está virando. As velas podem levar os mensageiros ou trazer comida a Aurélia.',
   option(2,'Soltar as velas','Canal dos Ventos'),option(0,'Trazer as provisões','Pomar Suspenso')),
 fork(17,'O canto na tempestade','Alguém pede socorro dentro do sino.','Uma voz pede ajuda dentro do sino. É possível gravar a canção ou usar o som para romper as correntes.',
   option(1,'Guardar a canção','Teatro Lunar'),option(2,'Romper as correntes','Docas Livres')),
 fork(20,'O nome de Alba','Umbra parou o tempo para salvar a irmã.','Era Alba, irmã de Umbra. Para impedir o naufrágio, ele congelou a manhã inteira. Uma só faísca escapou do barco.',
   option(0,'Aquecer a tripulação','Jardim de Inverno'),option(1,'Reconstruir a rota','Mapa das Estrelas')),
 fork(23,'As asas da cidade','Uma bateria. Dois circuitos.','A última bateria alimenta dois circuitos. Qual passagem acender antes da subida final?',
   option(2,'Ligar os aerobarcos','Píer do Horizonte'),option(0,'Acender os abrigos','Vila das Lanternas')),
 fork(26,'A última nota','Onde a canção de Alba vai ecoar?','Alba oferece uma passagem ao coração do castelo. Aonde vamos levar a última nota do sino?',
   option(1,'Gravar a nota na torre','Torre dos Nomes'),option(2,'Entregar a nota ao céu','Ponte dos Cometas'))
]
export const crossroads=n=>forks.find(f=>f.after===n)
export function sealCounts(path=[]){
 const t=[0,0,0]
 for(const k of path)t[k]++
 return t
}
export function outcome(path){
 const t=sealCounts(path)
 if(t.includes(4))return t.indexOf(4)
 if(t.every(n=>n===2))return 6
 // No seal can exceed four. With six votes, one or two seals now have three.
 return 3+t.indexOf(Math.min(...t))
}
const finish=(name,art,line,promise,voice)=>({name,art,line,promise,voice})
export const endings=[
 finish('Jardins do céu',0,'Umbra voltou no meio da festa. Alexandre deu a vida pelos filhos. Thathyany ouviu o choro dos irmãos e trouxe o pai de volta.','Gustavo e Samuel se jogaram nos braços do pai. Entre risos e lágrimas, os três agradeceram ao anjo.','“Eu prometi, não foi?”'),
 finish('Biblioteca das marés',1,'Gustavo encaixa o Rei na lombada de um livro. A maré devolve ao porto cada segundo roubado.','Alba registra as vozes que a tempestade levou. Agora qualquer criança pode ouvir a história da própria família.','“Encontrei a nossa página.”'),
 finish('Além do horizonte',2,'Alexandre abre as portas do céu com o peso do espadão. Alba assume o leme. O castelo se desfaz em velas brancas.','Uma frota parte das três cidades em busca de ilhas sem nome. Pela primeira vez, Umbra deixa a irmã escolher a direção.','“Qual de vocês vai ser o capitão hoje?”'),
 finish('A canção viajante',4,'Gustavo solta a partitura ao vento. A canção de Alba se divide em mil pássaros de papel que atravessam o eclipse.','Os habitantes não precisam mais esperar pelo sino. Levam a memória das ilhas a cada novo porto onde escolhem morar.','“Deixa a última nota pra quem chegar depois.”'),
 finish('O grande voo',5,'Samuel quebra o cadeado de uma imensa ave ferida. Ela abre as asas sob o navio e salva a tripulação.','Os antigos guardiões passam a transportar sementes e remédios. Alexandre funda com os filhos a primeira escola de voo.','“Um dia fui eu que carreguei vocês.”'),
 finish('Sementes de ontem',6,'A expedição enterra o relógio de Umbra. A árvore que nasce dele guarda uma lembrança em cada flor.','Sob os galhos, Alba e o irmão revivem a manhã antes da tempestade. Depois se despedem dela, sem prender o tempo.','“Amanhã a gente volta, juntos.”'),
 finish('A décima quarta badalada',3,'Uma flecha, o Rei e o espadão tocam o sino ao mesmo tempo. A décima quarta badalada abre um segundo que nunca existiu.','Alba desvia do recife. Umbra solta o relógio. As três cidades amanhecem juntas e a faísca pousa outra vez na mão de Samuel.','“Ainda dá tempo, pai.”  “Eu prometi, filho.”')
]
export const chapterNames=['O Castelo do Eclipse','O navio suspenso','O coração do sino']
export const chapterIndex=n=>Math.floor((n-1)/10)
export const voteTotal=s=>activeIds(s).reduce((count,i)=>count+(!s.players[i].bot&&s.votes[i]!==null?1:0),0)
export function decision(s){
 const humans=activeIds(s).filter(i=>!s.players[i].bot)
 const votes=humans.map(i=>s.votes[i]).filter(v=>v!==null)
 if(votes.length!==humans.length||!votes.length)return null
 const ones=votes.filter(v=>v===1).length
 return ones*2===votes.length?s.votes[s.captain]:Number(ones*2>votes.length)
}
const rules={
 wave:'A maré muda de faixa a cada rodada.',
 seal:'Cada herói ativo quebra um selo ao atacar.',
 nest:'Derrote os lacaios para dobrar seu dano.',
 call:'Um lacaio retorna a cada duas rodadas.',
 gust:'O vento desenha uma faixa de perigo.',
 flare:'O golpe acelera a cada três rodadas.',
 drain:'O vermelho também drena 8 MP.',
 veil:'Usem duas magias com MP para romper o véu.',
 pulse:'A segunda forma contra-ataca toda rodada.',
 last:'Meia vida traz lacaios. Preparem a barreira.'
}
function soloWarning(rule,base){
 if(rule==='veil')return 'Use uma magia com MP para romper o véu.'
 if(rule==='seal')return 'Ataque o chefe para quebrar o selo sombrio.'
 if(rule==='last')return 'Meia vida traz lacaios. Prepare a barreira.'
 return base
}
function partyLine(line,team){
 if(!team.length)return line
 const lead=heroes[team[0]].name
 let out=team.length===1?line.replace('pela equipe','por '+lead).replace('à equipe','a '+lead).replace('a equipe',lead):line
 for(const [id,name] of [[0,'Gustavo'],[1,'Alexandre'],[2,'Samuel']]){
  if(!team.includes(id)&&out.includes(name)){
   out=out.replace('faz o Rei avançar uma casa','destrava o eixo central')
    .replace('abre mão da coroa para salvar um peão','protege o peão solitário no tabuleiro')
    .replace('dispara a nota entre as nuvens','lança a nota entre as nuvens')
    .replace(name,lead)
  }
 }
 return out
}
// Scene is separate from the actor model, which also selects a matching move rig.
function stage(district,city,model,hp,rule,name,form,strike,ultimate,tone,line){
 return {district,city,model,hp,rule,name,form,strike,ultimate,tone,line,warning:rules[rule],
  adds:rule==='seal'?0:['nest','call','last'].includes(rule)?2:1}
}
const branch=(a,b)=>[a,b]
const chapters=[
 branch(
  stage('Estufa do Céu',1,3,4170,'drain','Flor de Vidro','Orquídea Boreal','Pólen de Gelo','Inverno Vivo','#46efac','Entre as raízes, uma bússola ainda aponta para um navio no céu.'),
  stage('Arquivo Azul',2,5,4210,'seal','Olho do Arquivo','Íris de Safira','Página Rasgada','Livro das Horas','#60d7ff','No diário, Gustavo encontra um navio desenhado acima das nuvens.')),
 stage('Mercado das Asas',1,2,4370,'gust','Lince do Vento','Lince do Trovão','Corte de Ar','Garra Sônica','#ffa34b','A vela rasgada traz o brasão de Umbra. O navio é da família dele.'),
 stage('Cais da Névoa',2,4,4590,'wave','Serpe de Névoa','Serpe das Monções','Nó de Chuva','Tufão de Prata','#5dbeff','No cais, duas filas esperam o mesmo barco. O sino chama pela equipe.'),
 branch(
  stage('Canal dos Ventos',2,1,4690,'gust','Albatroz Rubro','Albatroz Celeste','Vela Cortante','Passagem do Sul','#4cebef','Os mensageiros voltam com a matrícula do navio. Seu nome era Aurora.'),
  stage('Pomar Suspenso',1,6,4650,'nest','Colosso de Casca','Colosso Raiz','Espinhos de Âmbar','Raiz Profunda','#98e675','Uma menina divide uma maçã com Samuel. “Meu pai trabalhava no Aurora.”')),
 stage('Farol das Conchas',2,3,4890,'call','Sereia de Sal','Rainha de Espuma','Chuva de Sal','Catedral de Coral','#ff9fd2','Um pedido de socorro se repete no farol. Ele tem treze pulsos.'),
 stage('Pátio de Cobre',1,9,5010,'veil','Guarda de Cobre','Autômato Solar','Martelo do Dia','Forja da Tarde','#ffc053','Gustavo faz o Rei avançar uma casa. O som volta a correr pelo metal.'),
 stage('Festa dos Ecos',3,5,5200,'flare','Maestro Oco','Regente do Trovão','Acorde Roubado','Ópera da Noite','#d18cff','Samuel reconhece a voz da faísca no intervalo entre as notas.'),
 branch(
  stage('Teatro Lunar',3,7,5300,'seal','Onça da Lua','Onça das Estrelas','Dança de Prata','Garra de Órion','#ac9cff','O sino guardou a melodia. Na gravação, uma mulher chama Umbra de irmão.'),
  stage('Docas Livres',2,8,5380,'call','Enguia de Ferro','Enguia dos Mares','Correnteza','Âncora Partida','#34d6ce','O cadeado cede. Sob a ferrugem, há duas letras entrelaçadas. U e A.')),
 stage('Rua das Ampulhetas',3,6,5520,'drain','Vigia das Areias','Guardião dos Séculos','Areia Rubra','Último Grão','#ff8462','O relógio do navio parou um segundo antes de bater num recife.'),
 stage('Espelho da Maré',2,10,5780,'pulse','Espectro de Umbra','O Rei do Ontem','Memória Fria','Silêncio Azul','#70ccff','“Eu só queria mais um segundo”, confessa a sombra. A voz do sino responde.'),
 branch(
  stage('Jardim de Inverno',1,1,5290,'drain','Fênix da Geada','Asa das Neves','Orvalho','Zero Absoluto','#9af7ff','O gelo cede. A timoneira abre os olhos e desenha uma saída no vidro.'),
  stage('Mapa das Estrelas',3,5,5320,'gust','Astrônomo Cego','Astro Errante','Constelação','Rastro de Meteoros','#a8acff','As estrelas desenham uma saída pelo lado escuro do recife.')),
 stage('Praça das Marés',2,8,5510,'wave','Dragão do Recife','Dragão de Âmbar','Salto da Maré','Abismo de Mel','#ffb649','Alexandre ancora o navio. Pela primeira vez o convés para de tremer.'),
 stage('Oficina do Sol',1,6,5590,'call','Golem de Latão','Golem da Fornalha','Polia Solar','Núcleo Aceso','#ff8844','Sob as ferramentas, a equipe acha uma bateria que ainda pulsa.'),
 branch(
  stage('Píer do Horizonte',2,4,5810,'pulse','Arraia Celeste','Arraia de Luz','Órbita Azul','Maré de Estrelas','#68fdff','Os aerobarcos desenham uma ponte de luz até Celéstia.'),
  stage('Vila das Lanternas',3,3,5720,'drain','Luz Enganosa','Chama Violeta','Pavio de Luz','Véu Incandescente','#eb81ea','Crianças acendem lanternas nos telhados. Vistas do céu, elas formam uma seta.')),
 stage('Feira do Retorno',1,7,5920,'nest','Fera dos Telhados','Tigre de Jade','Salto de Jade','Tempestade de Folhas','#4fe99f','Dália guarda a última banca aberta. Dentro dela, o antigo badalo espera por Samuel.'),
 stage('Baile da Meia-Noite',3,9,6260,'veil','Mestre de Máscaras','Rei de Porcelana','Passo Quebrado','Máscara Partida','#faf2ac','O silêncio se quebra. Alba explica como alcançar o coração do castelo.'),
 branch(
  stage('Torre dos Nomes',3,5,6310,'seal','Vigia dos Nomes','O Esquecido','Eco de Tinta','Chuva de Letras','#83bfff','Ao gravar o nome de cada viajante, Gustavo revela uma escada no relógio.'),
  stage('Ponte dos Cometas',2,1,6410,'gust','Ave dos Cometas','Falcão da Aurora','Queda Celeste','Meteoro Vivo','#ffe27a','Samuel dispara a nota entre as nuvens. Ela desenha uma escada de cometas.')),
 stage('Câmara do Rei',0,2,6590,'pulse','Rei de Ébano','Xeque Eterno','Torre Quebrada','Roque Sombrio','#cfa2ff','Gustavo abre mão da coroa para salvar um peão. A última porta se move.'),
 stage('Forja do Tempo',0,9,6810,'flare','Gigante do Último Sol','Sol de Ferro','Forja do Eclipse','Peso de Mil Anos','#ff864b','Alexandre baixa a espada. “Eu prometi trazer a manhã de volta. Até pra você, Umbra.”'),
 stage('Coração do Sino',0,10,8490,'last','Umbra Primordial','Umbra, o Eterno','Décima Terceira Hora','Fim dos Tempos','#ffd45a','O relógio enfim anda. O próximo instante pertence à equipe.')
]
export const lastLevel=bosses.length+chapters.length
export const isBeyond=n=>n>bosses.length
export function sideFor(s,n=s.level){
 const f=crossroads(n-1)
 return f&&s.path?.[forks.indexOf(f)]===f.options[1].seal?1:0
}
export function encounter(s,n=s.level){
 const team=activeIds(s)
 if(!isBeyond(n)){
  const b=bosses[n-1]
  return team.length===1&&n===7?{...b,warning:soloWarning('seal',b.warning)}:b
 }
 const item=chapters[n-bosses.length-1]
 const p=Array.isArray(item)?item[sideFor(s,n)]:item
 return {...p,level:n,city:p.district,field:p.city,kind:bosses[p.model-1].kind,floor:0,
  warning:team.length===1?soloWarning(p.rule,p.warning):p.warning,line:partyLine(p.line,team)}
}
export const modelOf=s=>isBeyond(s.level)?encounter(s).model:s.level
export const regionOf=s=>isBeyond(s.level)?encounter(s).field:s.level<=6?Math.ceil(s.level/2):0
export const terrainOf=s=>isBeyond(s.level)?regionOf(s)?2*regionOf(s)-1:7+(s.level-27):s.level
export const fightRule=s=>isBeyond(s.level)?encounter(s).rule:({4:'wave',5:'gust',7:'seal',8:'call',9:'nest',10:'last'})[s.level]
export const isForkStage=n=>Boolean(crossroads(n-1))
export const extraTraining=n=>Math.max(0,Math.floor((n-8)/3))
