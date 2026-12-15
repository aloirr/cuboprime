import {nextLesson} from './lessons.js'
import {science} from './science.js'
import {MODES} from './content.js'
// A small deterministic PRNG keeps the same challenge across devices and reconnects.
export function rng(seed){
 let x=seed>>>0
 return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor((x/4294967296)*n)}
}
const fmt=n=>String(Math.round(n*100)/100).replace('.',',')
function numerical(prompt,value,why,unit='',step=1){
 let alt1=value-step,alt2=value+step
 if(alt1<=0)alt1=value+step*2
 return [prompt,...[value,alt1,alt2].map(n=>fmt(n)+unit),why]
}
function math(m,d,l,r) {
 const n=numerical,A=3+r(5),B=2+r(4),k=2+r(3)
 const [unit,place,speed]=[['cubos','ilha','carrinho'],['minérios','lua','módulo'],['chips','zona','robô']][m]
 const name=['torre','nave','máquina'][m]
 const x=10*A,y=10*B
 if(!d)return [
 n(`Já temos ${A+6} ${unit}. Chegaram mais ${B}. Quantos temos agora?`,A+B+6,`Some os dois lotes. ${A+6} + ${B} = ${A+B+6}.`),
 n(`A ${name} tinha ${A+12} pontos de energia. Gastou ${B+3}. Quantos sobraram?`,A+9-B,`Tire o gasto do total. ${A+12} − ${B+3} = ${A+9-B}.`),
 n(`Existem ${B} caixas com ${A} ${unit} em cada. Quantos no total?`,A*B,`${B} grupos de ${A} formam ${A*B}. Você pode somar ou multiplicar.`,'',B),
 n(`Divida ${3*A} ${unit} igualmente entre os 3 pilotos. Quanto cada um recebe?`,A,`${3*A} ÷ 3 = ${A}. Pense na tabuada do 3.`),
 n(`A senha da ${name} cresce sempre pelo mesmo salto. ${B}, ${2*B}, ${3*B}, ${4*B}… Qual é o próximo número?`,B*5,`Somamos ${B} a cada número. ${4*B} + ${B} = ${5*B}.`),
 n(`O painel da ${name} tem ${B} linhas com ${A} luzes cada. Se 2 apagarem, quantas ficam acesas?`,A*B-2,`Conte todas e tire duas. ${A} × ${B} − 2 = ${A*B-2}.`,'',2),
 n(`Um caminho na ${place} mede ${2*A+8} metros. A equipe já andou metade. Quantos metros faltam?`,A+4,`Metade do caminho ainda falta. Divida ${2*A+8} por 2.`,' m'),
 n(`Um ${speed} percorre ${B} metros a cada segundo. Quantos metros em ${k+1} segundos?`,B*(k+1),`São ${k+1} saltos de ${B} metros, ou ${B*(k+1)} m.`,' m',B),
 n(`Uma placa quadrada tem ${A} cm de lado. Quanto mede a volta completa?`,4*A,`O quadrado tem quatro lados iguais. ${A} × 4 = ${A*4}.`,' cm',A),
 n(`O trio tem 30 ${unit}. Cada piloto usa ${B} e guarda o restante. Quantos sobram para a equipe?`,30-3*B,`Três pilotos usam ${3*B} juntos. Faça 30 − ${3*B}.`,'',B)
 ][l]
 if(d===1)return [
 n(`Em ${B} minutos o ${speed} percorre ${A*B} km. Mantendo o ritmo, quanto percorre em ${B+3} minutos?`,A*(B+3),`A cada minuto são ${A} km. Multiplique por ${B+3}.`,' km',A),
 n(`A ${name} gastou 25% de ${A*20} unidades de energia. Quanto ainda tem?`,15*A,`Sobram 75% da carga. Três quartos de ${20*A} são ${15*A}.`,'',A*5),
 n(`Na ${place}, a razão de ${unit} azuis para verdes é 2 para 3. Com ${A*5} no total, quantos são verdes?`,3*A,`São 5 partes de ${A}. As 3 partes verdes somam ${3*A}.`,'',A),
 n(`Uma rota retangular mede ${A+3} m por ${B} m. Quanto mede o contorno?`,2*(A+3+B),`Some dois lados de cada medida. 2 × (${A+3} + ${B}) m.`,' m',2),
 n(`Resolva o código do hangar. Se ${B}x + ${k} = ${B*A+k}, quanto vale x?`,A,`Tire ${k} dos dois lados. Depois divida por ${B}.`),
 n(`Em três turnos, extraímos ${A*2}, ${A*3} e ${A*4} ${unit}. Qual a média?`,A*3,`A soma é ${A*9}. Divida pelos três turnos.`,'',A),
 n(`Há ${B} baterias boas e ${10-B} ruins em uma caixa. Qual a chance de sortear uma boa?`,B*10,`São ${B} entre 10 opções iguais, ou ${B*10}%.`,'%',10),
 n(`A capacidade da ${name} sobe de ${x} para ${x+2*A}. Qual o aumento percentual?`,20,`O ganho de ${2*A} dividido pela capacidade inicial de ${x} é 0,20.`,'%',10),
 n(`A caixa da ${name} mede ${A} m por ${B} m por ${k} m. Qual o volume?`,A*B*k,`Multiplique comprimento, largura e altura. ${A} × ${B} × ${k}.`,' m³',A*B),
 n(`Dois alarmes tocam agora. Um repete a cada ${2*A} s e outro a cada ${3*A} s. Quando voltarão a tocar juntos?`,6*A,`O menor múltiplo comum de ${2*A} e ${3*A} é ${6*A}.`,' s',A)
 ][l]
 return [
 n(`Cada melhoria da ${name} multiplica a produção por 1,2. Com ${A*25} iniciais, quanto renderá após duas melhorias?`,36*A,`Aplique o fator duas vezes. ${25*A} × 1,2² = ${36*A}.`,'',A),
 n(`Dois reparos independentes têm 80% de chance de sucesso cada. Qual a chance de pelo menos um funcionar?`,96,'O único fracasso total é 0,2 × 0,2 = 0,04. O complemento é 96%.','%',2),
 n(`O painel tem ${A+1} chaves. Quantos pares diferentes podemos ligar se a ordem não importa?`,(A+1)*A/2,`Há ${A+1} × ${A} sequências. Divida por dois para tirar pares repetidos.`,'',A),
 n(`O ${speed} avança ${3*B} km a leste e ${4*B} km ao norte. Qual a distância em linha reta ao início?`,5*B,`Pelo teorema de Pitágoras, use a raiz de ${3*B}² + ${4*B}².`,' km',B),
 n(`A ${name} consome ${A}x + ${B} por ciclo e produz ${A+3}x − ${3*k-B}. Para que x a produção iguala o consumo?`,k,`Subtraia ${A}x e some ${3*k-B} nos dois lados. Sobra 3x = ${3*k}.`),
 n(`Um sinal começa com ${A} pulsos e dobra por ciclo. Qual o total dos primeiros cinco ciclos, contando o inicial?`,A*31,`É uma progressão geométrica. Multiplique ${A} por (1 + 2 + 4 + 8 + 16).`,'',A),
 n(`A energia da ${name} cai pela metade a cada ${B} min. Em quanto tempo restará 12,5%?`,3*B,`São três meias-vidas. De 100% para 50%, depois 25%, depois 12,5%.`,' min',B),
 n(`Uma equipe cobre a ${place} em ${2*A} h, outra em ${6*A} h. Se dividirem o serviço sem sobreposição, quanto tempo levam juntas?`,1.5*A,`Some as taxas. 1/${2*A} + 1/${6*A} = 4/${6*A} do trabalho por hora. Inverta essa fração.`,' h',.5*A),
 n(`A pontuação de um salto do ${speed} é −x² + ${2*A}x + ${y}. Qual valor de x maximiza a pontuação?`,A,`O vértice da parábola está em −b/(2a) = −${2*A}/(−2).`),
 n(`De 5 módulos, 2 têm defeito. Sorteando 2 sem reposição, qual a chance de ambos estarem bons?`,30,'Primeiro 3/5 e depois 2/4. Multiplicando as probabilidades, 6/20 = 30%.','%',10)
 ][l]
}
function economics(m,d,l,r){
 const n=numerical,A=3+r(5),B=2+r(4),X=A*20,F=B*10
 const [stock,item,site]=[['blocos','torre','ilha'],['cristais','nave','estação'],['sensores','bateria','arena']][m]
 const c=' créditos'
 if(!d)return [
 n(`Você tem ${A+B+3} créditos. A ${item} custa ${A}. Quanto recebe de troco?`,B+3,`Seu saldo fica em ${A+B+3} − ${A} = ${B+3} créditos.`,c,2),
 n(`Na ${site}, cada pacote custa ${B} créditos. Quanto custam três pacotes?`,3*B,`O custo total é o preço de cada pacote vezes a quantidade. 3 × ${B} = ${3*B}.`,c,B),
 n(`Compramos ${stock} por ${A} créditos e vendemos o lote por ${A+B}. Qual foi o lucro?`,B,`O lucro é o que recebemos menos o que gastamos. ${A+B} − ${A} = ${B}.`,c),
 [`Qual oferta tem o menor preço por unidade?`,`4 ${stock} por 8`,`2 ${stock} por 6`,`3 ${stock} por 12`,'Divida o preço pela quantidade. Pagar 2 por unidade é melhor que pagar 3 ou 4.'],
 [`Há dinheiro para uma ${item} ou um motor. Se escolher a ${item}, do que abriu mão?`,'Do motor','Da própria escolha','De nada','O melhor uso que deixamos de fazer com o dinheiro se chama custo de oportunidade.'],
 n(`A equipe guarda ${B} créditos por rodada. Quantos terá após ${A} rodadas, começando em zero?`,A*B,`É uma poupança. Somando ${B} a cada rodada por ${A} rodadas, temos ${A*B}.`,c,B),
 [`A ${site} precisa de energia para sobreviver. O que deve vir antes da pintura?`,'Energia suficiente','Uma faixa nova','Um adesivo raro','Priorizar necessidades antes de desejos é uma forma de planejar o orçamento.'],
 n(`Uma ${item} custa ${A*2}. O preço cai à metade. Quanto custa agora?`,A,`Um desconto de metade divide o preço por 2. ${2*A} ÷ 2 = ${A}.`,c),
 n(`Temos 20 créditos para comprar ${stock} a 3 cada. Quantos podemos comprar no máximo?`,6,'Seis custam 18. Sete custam 21, que passa do orçamento.',''),
 n(`A equipe recebe 25 créditos. Precisa guardar ${A} e gastar ${B} em energia. Quanto sobra para melhorias?`,25-A-B,`O orçamento livre é 25 menos a reserva e o gasto. 25 − ${A} − ${B} = ${25-A-B}.`,c,B)
 ][l]
 if(d===1)return [
 n(`O custo fixo da ${site} é ${F}. Cada lote custa mais ${A}. Quanto custam 5 lotes no total?`,F+5*A,`Custo total = fixo + variável. ${F} + 5 × ${A}.`,c,A),
 n(`O preço da ${item} caiu 20% sobre ${X} créditos. Quanto paga a equipe?`,X*.8,`Um desconto de 20% deixa 80% do preço. ${X} × 0,8.`,c,2*A),
 n(`Um lote com ${A} ${stock} custa ${A*B}. Por quanto sai cada unidade?`,B,`Preço unitário = ${A*B} ÷ ${A}.`,c),
 n(`Fabricar uma ${item} custa ${A*3}. Se a vender por ${A*5}, qual será a margem de lucro sobre a venda?`,40,`Lucro de ${A*2} dividido pela receita de ${A*5} = 40%.`,'%',10),
 [`Um apagão reduz a oferta de ${stock}. A procura continua a mesma. O preço tende a…`,'Subir','Cair','Virar zero','Se a procura não cai, a escassez de um bem tende a aumentar seu preço.'],
 n(`Uma melhoria custa ${A*B} créditos e poupa ${A} por turno. Em quantos turnos se paga?`,B,`Divida o investimento pela economia por turno. ${A*B} ÷ ${A}.`,''),
 n(`A ${site} tem ${X} créditos e rende 10% simples por ano. Quanto terá em 2 anos sem gastar?`,1.2*X,`A cada ano soma 10% do valor inicial, ou ${A*2}. Em dois, soma ${A*4}.`,c,2*A),
 [`O orçamento da ${site} compra menos ${stock} que antes, pois os preços em geral subiram. Que fenômeno é esse?`,'Inflação','Desconto','Permuta','A inflação é a alta geral dos preços. Sem aumentar o orçamento, o poder de compra diminui.'],
 n(`O vendedor recebe ${5*A} por lote e gasta ${3*A}. Qual é o lucro por 4 lotes sem outros custos?`,8*A,`São ${2*A} de lucro por lote × 4.`,c,2*A),
 n(`A ${site} tem custo fixo de ${A*B}. Cada venda deixa ${B} depois dos custos variáveis. Quantas vendas bastam para empatar?`,A,`Cada venda cobre ${B} dos custos fixos. Divida ${A*B} por ${B}.`,'')
 ][l]
 return [
 n(`Uma ${item} de 100 recebe aumento de 20% e depois desconto de 20%. Preço final?`,96,'O desconto incide sobre 120, após o aumento. 100 × 1,2 × 0,8 = 96.',c,4),
 n(`Aplicamos ${100*A} créditos a 10% compostos por ciclo. Quanto teremos depois de 2 ciclos?`,121*A,`Juros compostos rendem sobre o saldo acumulado. ${100*A} × 1,1².`,c,A),
 n(`Uma missão paga ${4*F} com chance de 75% ou nada caso falhe. Custa ${F} para iniciar. Qual o ganho líquido esperado?`,2*F,`Receita esperada = 0,75 × ${4*F}. Subtraia o custo certo de ${F}.`,c,F),
 n(`O preço dos ${stock} sobe 10% e a quantidade demandada cai 15%. Qual o módulo da elasticidade, usando as variações dadas?`,1.5,'Divida a queda percentual de quantidade pelo aumento percentual de preço. 15/10 = 1,5.','',.5),
 n(`A ${site} paga ${A*B} de custo fixo. Cada ${item} vende por ${B+7} e custa 7 para montar. Quantas vendas dão equilíbrio?`,A,`Margem de contribuição = ${B} por unidade. O ponto de equilíbrio é ${A*B} dividido por ${B}.`,''),
 [`O trio já gastou 90 créditos irrecuperáveis em uma ${item}. Terminar custa 25, mas rende só 20. Sem outros ganhos, o que fazer?`,'Parar e guardar os 25','Gastar 25 para recuperar 90','Terminar, pois já começou','Os 90 já gastos são custo afundado. Continuar custaria mais 5 líquidos.'],
 n(`O fundo da ${site} rendeu 21% e houve inflação de 10% no período. Qual o retorno real exato?`,10,'Divida os fatores. 1,21 ÷ 1,10 = 1,10. O ganho real é de 10%.','%',1),
 n(`Um contrato paga ${A*110} créditos daqui a um ciclo. Com desconto financeiro de 10% por ciclo, quanto vale hoje?`,A*100,`Valor presente = ${A*110} / 1,10.`,c,10*A),
 [`Em uma hora, a base A produz 6 ${stock} ou 3 motores. B produz 4 ou 1. Quem sacrifica menos ${stock} por motor?`,'Base A','Base B','As duas sacrificam igual','A abre mão de 2 unidades por motor, B de 4. A tem vantagem comparativa em motores.'],
 n(`Investir 100 agora paga 60 após um ciclo e 66 após dois. Com taxa de 10% por ciclo, qual o valor presente líquido aproximado?`,9.09,'60/1,1 + 66/1,21 − 100 = 9,09. Um VPL positivo indica ganho acima da taxa exigida.',c,5)
 ][l]
}
export function challenge(s,id){
 const mode=MODES.indexOf(s.game),l=s.level-1,d=s.players[id].diff
 const topic=(id+l+mode)%3, random=rng(s.seed+id*971+l*877+d*41+mode*7907)
 const practice=Boolean(s.unlocked?.length)
 const bank=l<10?'cubo':l<20?'frota':'arena'
 // Replays use a different science problem, without swapping a live crystal on reconnection.
 const [question,right,b,c,why,hint]=l>=10&&!(topic===1&&practice&&random(2))?nextLesson(s,topic,d,random,numerical):
   topic===0?math(mode,d,l,random):topic===1?science[bank][d][l%10]:economics(mode,d,l,random)
 const choices=[right,b,c]
 for(let j=2;j>0;j--){const k=random(j+1);[choices[k],choices[j]]=[choices[j],choices[k]]}
 const clue=hint||(l===0&&topic===2?'Subtraia o preço do valor que você entregou.':
   topic===1?'Pense no que acontece na natureza e descarte uma opção.':
   topic===0?'Separe os números e confira o que a pergunta pede.':'Compare o que entra com o que sai.')
 return {topic,question,choices,why,clue,correct:choices.indexOf(right)}
}
