export const MODES=['cubo']
export const ids=[0,1,2,3]
export const FOE=4
export const activeIds=s=>ids.filter(i=>Boolean(s?.players?.[i]))
export const subjects=['Matemática','Ciência','Economia']
export const journey='Jornada Heroica'

const spell=(name,label,icon,cost,mult,details,area=0,extra={})=>({name,label,icon,cost,mult,details,area,...extra})
export const heroes=[
 {name:'Gustavo',job:'Paladino',color:'#70c7ff',item:'Espada do Rei',set:'Marés',seal:'king',hp:145,mp:65,attack:24,def:9,speed:5.5,
  trait:'Cura o grupo e combina luz com ataque.',
  skills:[
   spell('Luz do Trono','Luz real','king',0,1.12,'Recupera 14 MP e cura o aliado mais ferido.',0,{healOne:12}),
   spell('Cura da Coroa','Cura','heart-pulse',16,.84,'Restaura 34 de vida para todos.',0,{heal:34}),
   spell('Roque Celeste','Roque','shield-check',19,1.48,'Protege a equipe com uma barreira de 20.',0,{shield:20}),
   spell('Maré do Graal','Maré','waves',26,1.6,'Cura a equipe e atinge todos os alvos.',.98,{heal:27}),
   spell('Xeque-Mate Real','Xeque-mate','crown',31,2.7,'Luz intensa. Restaura 12 MP de cada aliado.',.55,{mana:12})]},
 {name:'Alexandre',job:'Berserker',color:'#56f8b5',item:'Espadão do Eclipse',set:'Atlas',seal:'eclipse',hp:175,mp:46,attack:30,def:11,speed:5,
  trait:'Ativa Fúria e multiplica o dano dos próximos golpes.',
  skills:[
   spell('Talho de Jade','Talho','sword',0,1.08,'Recupera 14 MP e canaliza a força do eclipse.'),
   spell('Fúria Rubra','Fúria','flame',12,.95,'Os próximos dois ataques causam 2,4 vezes o dano.',0,{rage:2}),
   spell('Fenda de Magma','Fenda','zap',16,1.65,'Atinge toda a linha inimiga.',1.1),
   spell('Punho Colossal','Colosso','mountain',21,1.92,'Recupera 25 de vida e abala os lacaios.',.66,{self:25}),
   spell('Eclipse Abissal','Eclipse','eclipse',29,2.6,'Libera o poder do eclipse em toda a arena.',1.45)]},
 {name:'Samuel',job:'Arqueiro Mágico',color:'#ffad61',item:'Arco Solar',set:'Solar',seal:'bow',hp:125,mp:80,attack:26,def:7,speed:6.4,
  trait:'Acerta vários alvos ou concentra a magia no chefe.',
  skills:[
   spell('Flecha Solar','Flecha','bow',0,1.17,'Recupera 14 MP e atinge o chefe.'),
   spell('Chuva de Astros','Chuva','sparkles',14,1.38,'Chuva mágica em todos os inimigos.',1.5),
   spell('Cometa Carmesim','Cometa','star',19,2.25,'Concentra toda a luz em um alvo.'),
   spell('Tormenta Celeste','Tormenta','cloud-lightning',23,1.86,'Causa dano mágico em toda a área.',1.92),
   spell('Supernova','Supernova','sun',33,3.16,'Explosão solar contra todos os inimigos.',2.1)]},
 {name:'Lucas Noronha',job:'Guerreiro Nerd',color:'#d4adff',item:'Lâmina D20',set:'Poliedro',seal:'gem',hp:160,mp:58,attack:27,def:10,speed:5.3,
  trait:'Calcula críticos com o D20, ergue escudos rúnicos e recupera vida.',
  skills:[
   spell('Corte Binário','Binário','swords',0,1.14,'Recupera 14 MP e grava um traço rúnico no alvo.'),
   spell('Rolagem Crítica','D20','gem',15,1.28,'Ergue 16 de barreira e foca +65% no próximo golpe.',0,{shield:16,focus:1}),
   spell('Compilação Arcana','Compilar','orbit',19,1.62,'Atinge toda a área e devolve 6 MP à equipe.',1.25,{mana:6}),
    spell('Pausa pro Cacau','Cacau','heart',22,1.84,'Recupera 30 de vida e acerta os lacaios próximos.',.7,{self:30}),
    spell('Crítico 20 Natural','20 Natural','sparkles',30,2.85,'Poliedro máximo em área com 18 de barreira.',1.85,{shield:18})]}
]
export const bosses=[
 ['Aurélia','Fênix Solar','phoenix','A Fênix roubou a luz dos jardins. Reúnam os cristais de luz.','Brasas cercam um herói por vez.',610,0],
 ['Aurélia','Nix','cat','A pantera guarda a ponte para Porto Coral.','Dois sentinelas fortalecem a pantera.',910,2],
 ['Porto Coral','Medusa de Cristal','jelly','Sigam o brilho do farol para libertar o porto.','Cristais brotam nos círculos marcados.',1240,1],
 ['Porto Coral','Leviatã','dragon','O dragão marinho bloqueou os barcos da cidade.','As ondas atingem parte do cais.',1550,2],
 ['Celéstia','Oráculo do Tempo','orb','O relógio parou. Acendam as engrenagens de luz.','O raio do relógio cruza a praça.',1840,2],
 ['Celéstia','Atlas','titan','Atlas mantém o portal do castelo selado.','O piso treme nos círculos marcados.',2280,2],
 ['Castelo do Eclipse','Nix Ômega','cat','Nix voltou com uma coroa de selos sombrios.','Cada herói ativo precisa atingir o seu selo.',2790,2],
 ['Castelo do Eclipse','Leviatã Ômega','dragon','A maré invadiu o segundo andar.','Invoca novos lacaios a cada duas rodadas.',3410,2],
 ['Castelo do Eclipse','Atlas Ômega','titan','A couraça do colosso se regenera.','A defesa dobra se um lacaio sobreviver.',4050,2],
 ['Castelo do Eclipse','Imperador Umbra','emperor','Unam as relíquias para devolver a luz às três cidades.','Com meia vida ele entra em eclipse e chama reforços.',5290,2]
].map(([city,name,kind,intro,warning,hp,adds],i)=>({level:i+1,city,name,kind,intro,warning,hp,adds,floor:i>=6?i-5:0}))
export const rewards=[
 {i:2,passive:'Luz solar',info:'A equipe recupera 7 de vida a cada rodada.'},
 {i:0,passive:'Fonte das marés',info:'A equipe recupera 6 MP por rodada.'},
 {i:1,passive:'Força de Atlas',info:'Todo o dano da equipe aumenta 20%.'},
 {i:3,passive:'Aurora eterna',info:'A equipe começa a próxima campanha com uma bênção de 25 de vida.'}
]
export const shop=[
 {name:'Vigor',icon:'heart',cost:6,info:'+15 de vida máxima'},
 {name:'Mana',icon:'droplet',cost:5,info:'+10 de MP máximo'},
 {name:'Poder',icon:'zap',cost:8,info:'+3 de força'},
 {name:'Fôlego',icon:'wind',cost:5,info:'Recarga 0,25 s menor'}
]
export const cities=[bosses[0].city,bosses[2].city,bosses[4].city]
export const localities=l=>l>6?'Andar '+(l-6):bosses[l-1].city
export const newSkill=n=>n<7&&n%2===1?(n+3)/2:null
export const upgrade='Vida +20 · MP +10 · Força +4 · Defesa +3 · Velocidade +0,5 · Fôlego +1'
export const gemPos=i=>[[-4.5,-1.5],[-1.5,-3.25],[1.5,-3.25],[4.5,-1.5]][i]
export const spawns=i=>[[-4.2,6.8],[-1.4,8.4],[1.4,8.4],[4.2,6.8]][i]
