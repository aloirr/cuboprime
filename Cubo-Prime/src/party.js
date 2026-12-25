import {heroes} from './content.js'

// A party can have one support. Never edit the shared hero list across rooms.
const support=heroes[0]
export const angel={
 ...support,name:'Thathyany',job:'Anjo',item:'Luz da aurora',set:'Asas da manhã',
 trait:'Ocupa a vaga de Gustavo. Cura a equipe e restaura MP.',
 skills:[
  {...support.skills[0],name:'Pena de Luz',label:'Pena',healOne:16,mult:1,details:'Recupera 14 MP e cura 16 PV do aliado mais ferido.'},
  {...support.skills[1],name:'Canto da Aurora',label:'Canto',heal:30,mana:4,details:'Restaura 30 PV e 4 MP de cada aliado.'},
  {...support.skills[2],name:'Asas Guardiãs',label:'Asas',shield:25,mult:1.3,details:'Protege a equipe com uma barreira de 25.'},
  {...support.skills[3],name:'Chuva de Estrelas',label:'Estrelas',heal:32,mult:1.4,details:'Atinge todos os inimigos e cura 32 PV da equipe.'},
  {...support.skills[4],name:'Milagre dos Jardins',label:'Milagre',mana:8,heal:45,mult:2.2,details:'Atinge todos os inimigos e devolve 45 PV e 8 MP à equipe.'}
 ]
}
export const member=(s,i)=>i===0&&s?.angel?angel:heroes[i]
