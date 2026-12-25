import {activeIds,heroes} from './content.js'

export const heroArcs=[
 {
  title:'O Estrategista da Coroa',
  summary:'Transforma cada praça em tabuleiro vivo para antecipar perigos e proteger quem caminha ao seu lado.',
  epilogue:'Gustavo inaugura a mesa aberta de Porto Coral, ensinando tática e defesa às crianças das três cidades.'
 },
 {
  title:'O Guardião da Promessa',
  summary:'Empunha o Espadão do Eclipse na linha de frente para cumprir a palavra de devolver a manhã às ilhas.',
  epilogue:'Alexandre firma o espadão no mirante de Aurélia e celebra o amanhecer livre na praça.'
 },
 {
  title:'O Ouvinte da Faísca',
  summary:'Escuta a frequência oculta dos cristais e guia as estrelas das três cidades de volta ao céu.',
  epilogue:'Samuel dispara flechas solares sobre Celéstia, acendendo constelações que nunca mais apagam.'
 },
 {
  title:'O Arquiteto do Poliedro',
  summary:'Aos 35 anos, une raciocínio de código, tática de RPG de mesa e cacau quente para decifrar o relógio de Umbra.',
  epilogue:'Lucas Noronha cataloga as 20 faces do relógio, brinda com cacau em Aurélia e abre a guilda tática das ilhas.'
 }
]

export const exclusiveScenes=[
 {
  id:'samuel-faisca',
  level:1,
  heroes:[2],
  place:'Feira de Aurélia',
  title:'O Sussurro na Brasa',
  line:'Antes das pistas da feira, Samuel encosta o Arco Solar no chão e ouve um riso suave na faísca: “Treze badaladas não bastam para prender a manhã.”'
 },
 {
  id:'noronha-cacau',
  level:2,
  heroes:[3],
  place:'Banca da Tainá · Aurélia',
  title:'Pausa Tática pro Cacau',
  line:'Tainá reconhece a pulseira de contas de Lucas Noronha e serve cacau quente. Ele gira o D20 no balcão: “Aos 35 anos de campanha, ninguém enfrenta Nix sem café ou cacau. 20 natural no orçamento!”'
 },
 {
  id:'gustavo-xadrez',
  level:4,
  heroes:[0],
  place:'Praça de Porto Coral',
  title:'Abertura da Fonte Real',
  line:'Gustavo lê os canais do porto como colunas de xadrez: “Se o Leviatã avançar pela maré alta, preparo o Roque Celeste antes da resposta.”'
 },
 {
  id:'alexandre-farol',
  level:6,
  heroes:[1],
  place:'Festa de Celéstia',
  title:'Juramento Diante do Portal',
  line:'Com os faróis acesos, Alexandre apoia o Espadão do Eclipse nos paralelepípedos: “Enquanto eu estiver de pé, nenhuma sombra apaga esta festa.”'
 },
 {
  id:'trio-tatico-velas',
  level:12,
  heroes:[0,1,3],
  combo:true,
  place:'Mercado das Asas',
  title:'Conselho Tático das Velas',
  line:'Alexandre segura o mastro, Gustavo calcula o vento e Noronha trava o pino rúnico com a Lâmina D20: “Vanguarda, xadrez e código limpo na mesma rota!”'
 },
 {
  id:'duo-gustavo-noronha',
  level:15,
  heroes:[0,3],
  combo:true,
  place:'Farol das Conchas',
  title:'Xadrez Encontra D20',
  line:'Gustavo antecipa três lances nos treze pulsos do farol; Noronha rola o poliedro na palma: “Teu Roque garante a defesa exata e meu 20 natural fecha a conta!”'
 },
 {
  id:'noronha-automato',
  level:16,
  heroes:[3],
  place:'Pátio de Cobre',
  title:'Depuração do Autômato',
  line:'Diante das engrenagens travadas, Lucas Noronha toca o peito do Guarda de Cobre com a Lâmina D20: “Laço infinito no relógio de treze horas? Vou refatorar esse escudo na espada!”'
 },
 {
  id:'samuel-compasso',
  level:17,
  heroes:[2],
  place:'Festa dos Ecos',
  title:'A Nota Entre os Silêncios',
  line:'No intervalo do Maestro Oco, Samuel ergue uma flecha luminosa: “Tem uma nota escondida entre as batidas — é a canção da Alba mostrando o ponto fraco!”'
 },
 {
  id:'trio-familia-conves',
  level:22,
  heroes:[0,1,2],
  combo:true,
  place:'Praça das Marés',
  title:'Memória no Convés do Aurora',
  line:'Com o navio enfim ancorado, Alexandre sorri para Gustavo e Samuel firmando as cordas: “Olhem só até onde nós três trouxemos esta manhã.”'
 },
 {
  id:'duo-alexandre-noronha',
  level:23,
  heroes:[1,3],
  combo:true,
  place:'Oficina do Sol',
  title:'Força Bruta e Código Limpo',
  line:'Alexandre ergue o gerador de latão com um braço enquanto Noronha fecha o circuito em série: “Força de titã com arquitetura de 35 anos — pode vir, Golem!”'
 },
 {
  id:'duo-samuel-noronha',
  level:26,
  heroes:[2,3],
  combo:true,
  place:'Baile da Meia-Noite',
  title:'Potência de Dois no Salão',
  line:'Samuel conta o compasso dobrando — 2, 4, 8, 16 — e Noronha sorri erguendo o D20: “Progressão binária perfeita! Esse chefe entrou na nossa tabela de crítico.”'
 },
 {
  id:'gustavo-coroa',
  level:28,
  heroes:[0],
  place:'Câmara do Rei',
  title:'O Gambito da Coroa',
  line:'O tabuleiro de mármore reconhece a Espada do Rei. Gustavo inclina a lâmina diante do peão solitário: “Nenhuma coroa vale o jogo se esquecer quem abriu a fileira.”'
 },
 {
  id:'alexandre-forja',
  level:29,
  heroes:[1],
  place:'Forja do Tempo',
  title:'A Bigorna da Manhã',
  line:'O calor da forja faz o aço do Espadão cantar. Alexandre ergue a guarda diante do último fogo: “O tempo não foi feito para guardar medo, Umbra — foi feito para viver.”'
 },
 {
  id:'quarteto-prisma',
  level:30,
  heroes:[0,1,2,3],
  combo:true,
  place:'Coração do Sino',
  title:'Os Quatro Vértices do Prisma',
  line:'Safira, jade, âmbar e ametista ressoam juntos diante de Umbra Primordial. O sino reconhece o quarteto completo e desperta um acorde inédito nas três cidades.'
 }
]

export function partyHasScene(team,scene){
 return scene.heroes.every(i=>team.includes(i))
}

export function scenesForLevel(s,level=s.level){
 const team=activeIds(s)
 if(!team.length)return []
 return exclusiveScenes.filter(sc=>sc.level===level&&partyHasScene(team,sc))
}

export function sceneById(id){
 return exclusiveScenes.find(sc=>sc.id===id)||null
}

export function heroScenesFor(s,heroId){
 const seen=new Set(s?.scenes||[])
 return exclusiveScenes.filter(sc=>sc.heroes.includes(heroId)).map(sc=>({...sc,seen:seen.has(sc.id)}))
}

export function formationPreview(team){
 if(!team.length)return 'Selecione de 1 a 4 heróis.'
 if(team.length===1)return heroes[team[0]].trait
 const combos=exclusiveScenes.filter(sc=>sc.combo&&partyHasScene(team,sc)).map(sc=>sc.title)
 return combos.length?'Encontros · '+combos.join(' · ')+'.':team.map(i=>heroes[i].job).join(' · ')+'.'
}

export function partyEpilogue(s){
 const team=activeIds(s)
 if(!team.length)return ''
 const lines=team.map(i=>heroArcs[i].epilogue)
 if(team.length===1)return lines[0]
 if(team.length===4)return lines.join(' ')+' No centro da praça, o D20 de Noronha marca 20 ao lado da Coroa, do Eclipse e do Arco Solar.'
 return lines.join(' ')
}
