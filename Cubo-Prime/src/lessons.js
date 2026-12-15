// Problems for the second and third chapters. Each prompt is posed in the current district.
const natural=[
 ['O que as folhas usam como fonte de energia na fotossíntese?','A luz do Sol','O som do sino','O sal do solo','Pense no que falta à noite.','A clorofila capta energia luminosa para a produção de açúcares.'],
 ['O que enche as velas do aerobarco?','Ar em movimento','Luz refletida','Calor do casco','Perceba o que faz a bandeira balançar.','Vento é ar em movimento. Ele exerce força sobre as velas.'],
 ['Que material deixa um ímã comum se prender com mais força?','Ferro','Madeira seca','Vidro','Lembre das peças tiradas do cais.','O ferro é ferromagnético e é atraído por ímãs.'],
 ['Que instrumento indica de onde sopra o vento?','Biruta','Balança','Termômetro','Qual deles se move com o ar?','Uma biruta gira e aponta a direção em que o ar se desloca.'],
 ['Como um eco chega aos nossos ouvidos?','Som refletido','Luz absorvida','Ar congelado','Pense no som voltando de uma parede.','Uma superfície reflete ondas sonoras, que chegam um pouco depois do som inicial.'],
 ['O que deve cobrir um fio de cobre para servir de isolante?','Borracha','Alumínio','Ferro','Procure um material que dificulte a passagem de corrente.','A borracha é isolante elétrico. Os outros materiais são condutores.'],
 ['Qual parte do corpo detecta os sons da festa?','Ouvidos','Olhos','Nariz','Lembre do sentido da audição.','No ouvido interno, vibrações se transformam em sinais nervosos.'],
 ['No espaço vazio, qual sinal pode viajar entre dois navios?','Luz','Assobio','Batida de tambor','Um desses sinais não depende do ar.','A luz se propaga no vácuo. O som precisa de um meio material.'],
 ['O que torna o caminho de uma sombra diferente ao longo do dia?','Rotação da Terra','Mudança do vento','Cor do chão','Observe a posição aparente do Sol.','O giro da Terra altera a direção de onde vemos a luz do Sol.'],
 ['Qual espelho espalha os raios de luz que chegam paralelos?','Convexo','Plano','Côncavo','Pense nos espelhos arredondados que mostram uma área maior.','O espelho convexo faz os raios paralelos divergirem.'],
 ['Como se chama a passagem do gelo para a água líquida?','Fusão','Condensação','Evaporação','É o que acontece quando o gelo derrete.','Na fusão, uma substância passa do estado sólido ao líquido.'],
 ['O que mais influencia as marés na Terra?','Gravidade da Lua','Som dos barcos','Calor da areia','Pense no satélite natural do nosso planeta.','As diferenças na atração gravitacional da Lua criam o principal efeito de maré.'],
 ['Qual fonte transforma o movimento do ar em eletricidade?','Eólica','Solar','Geotérmica','Procure as pás que giram no alto de uma torre.','As turbinas eólicas aproveitam a energia cinética do vento.'],
 ['Qual mudança ajuda um barco de mesma massa a flutuar mais alto?','Água mais densa','Água menos densa','Tinta mais escura','Compare água doce e água do mar.','Em um fluido mais denso, o barco desloca menos volume para equilibrar seu peso.'],
 ['O badalo faz o sino soar porque o metal começa a…','Vibrar','Derreter','Evaporar','O som começa com um movimento muito rápido de ida e volta.','A vibração do metal produz ondas de pressão no ar.'],
 ['Quais luzes juntas, em intensidades iguais, formam ciano?','Verde e azul','Vermelho e verde','Vermelho e azul','Lembre dos faróis da festa.','Na mistura aditiva, verde e azul formam ciano.'],
 ['O que forma o rastro brilhante de uma estrela cadente?','Um meteoro','Um avião parado','Uma lua nova','Um pequeno fragmento entra na atmosfera.','O gás aquecido e o material do meteoro emitem luz ao cruzar a atmosfera.'],
 ['Qual mudança aumenta a pressão de uma peça sobre o tabuleiro sem mudar o peso?','Base menor','Base maior','Pintar de azul','Compare uma ponta fina com uma sola larga.','Pressão é força dividida pela área. A base menor concentra a força.'],
 ['Por que o cabo de madeira esquenta mais devagar que o metal?','Conduz menos calor','Cria gelo','Não tem massa','Compare os materiais do cabo e da ferramenta.','A madeira é pior condutora de calor do que o metal.'],
 ['O que encobre o Sol em um eclipse solar visto da Terra?','A Lua','Marte','A sombra da Terra','Qual corpo passa entre a Terra e o Sol?','A Lua passa entre o Sol e a Terra, ocultando a luz em parte do planeta.']
]
export function nextLesson(s,topic,d,r,n){
 const l=s.level-11
 if(topic===1){
  const [q,a,b,c,h,why]=natural[l]
  return [q,a,b,c,why,h]
 }
 const A=2+r(d?6:4),B=2+r(d?7:3),C=A+B
 const count=(question,answer,hint,why,unit='',step=1)=>[...n(question,answer,why,unit,step),hint]
 const coin=(q,v,h,w)=>count(q,v,h,w,' créditos')
 if(topic===0)switch(l){
  case 0:return count(`Há ${A} cristais em cada um de ${B} painéis. Quantos há ao todo?`,A*B,'Some grupos iguais.',`${B} × ${A} = ${A*B} cristais.`)
  case 1:return count(`Uma vela triangular tem base de ${2*A} m e altura de ${B} m. Qual a área?`,A*B,'O triângulo ocupa metade do retângulo.',`${2*A} × ${B} ÷ 2 = ${A*B} m².`,' m²')
  case 2:return count(`A rota mede ${3*A} km. Já navegamos um terço. Quanto falta?`,2*A,'Ainda faltam duas partes iguais.',`Dois terços de ${3*A} são ${2*A} km.`,' km')
  case 3:return count(`Havia ${C*2} sacos. Metade já chegou. Quantos ainda faltam?`,C,'Divida em dois grupos iguais.',`${2*C} ÷ 2 = ${C}.`)
  case 4:return count(`Dois sinais piscam juntos agora, um a cada ${A} s e o outro a cada ${3*A} s. Quando coincidem de novo?`,3*A,'Ache o primeiro múltiplo comum positivo.',`O segundo pisca quando o primeiro completa três ciclos.`,' s',A)
  case 5:return count(`O painel tem ${C} fileiras de ${A} lâmpadas. ${B} queimaram. Quantas acendem?`,C*A-B,'Multiplique antes de subtrair.',`${C} × ${A} − ${B} = ${C*A-B}.`)
  case 6:return count(`A música segue em saltos iguais. ${A}, ${2*A}, ${3*A}… E agora?`,4*A,'Descubra quanto se soma a cada nota.',`Mais ${A} leva a ${4*A}.`)
  case 7:return count(`Um tambor faz ${A} batidas por segundo. Quantas em meio minuto?`,A*30,'Quantos segundos há em meio minuto?',`São 30 × ${A} = ${30*A} batidas.`,'',A)
  case 8:return count(`Um relógio atrasa ${B} minutos por hora. Quanto perde em ${A} horas?`,A*B,'O atraso se repete a cada hora.',`${B} × ${A} = ${A*B} minutos.`,' min')
  case 9:return count(`O navio tem ${C} vagas. ${A} estão ocupadas. Quantas estão livres?`,B,'Tire as vagas já ocupadas.',`${C} − ${A} = ${B}.`)
  case 10:return count(`O termômetro foi de −${A} °C a ${B} °C. De quantos graus foi a alta?`,C,'Vá até zero e depois até a temperatura final.',`${A} + ${B} = ${C} graus.`,' °C')
  case 11:return count(`No mapa, 1 cm representa ${A} km. Quanto representam ${B} cm?`,A*B,'Use a escala a cada centímetro.',`${A} × ${B} = ${A*B} km.`,' km')
  case 12:return count(`A bateria tinha ${A*10} pontos. Ganhou mais ${B}. Quantos tem?`,A*10+B,'Some a carga nova à que já havia.',`${A*10} + ${B} = ${10*A+B}.`)
  case 13:return count(`Quatro barcos levam ${4*A} pessoas ao todo, em grupos iguais. Quantas por barco?`,A,'Divida o total em quatro grupos.',`${A*4} ÷ 4 = ${A}.`)
  case 14:return count(`Há ${A} peças douradas entre ${A*4} peças iguais. Qual a chance de tirar uma dourada ao acaso?`,25,'Faça a razão entre peças douradas e o total.',`Uma peça em quatro equivale a 25%.`,'%',10)
  case 15:return count(`São ${A} dançarinos em cada lado do salão. Dois lados estão cheios. Quantos dançarinos?`,2*A,'Conte os dois lados.',`${A} + ${A} = ${2*A}.`)
  case 16:return count(`Um cometa cruza ${A*B} km em ${B} s. Qual a velocidade média nesse trecho?`,A,'Divida a distância pelo tempo.',`${A*B} ÷ ${B} = ${A} km/s.`,' km/s')
  case 17:return count(`Um tabuleiro quadrado tem ${C} casas por lado. Quantas casas no total?`,C*C,'O número de linhas é igual ao de colunas.',`${C}² = ${C*C}.`,'',C)
  case 18:return count(`A forja precisa de 20 pedras. Já temos ${C}. Quantas faltam?`,20-C,'Quanto falta para chegar a vinte?',`20 − ${C} = ${20-C}.`)
  default:return count(`Uma badalada soa a cada ${A} segundos. A primeira toca agora. Em quanto tempo toca a 14ª?`,13*A,'Conte os intervalos, sem incluir o instante inicial.',`São 13 intervalos de ${A} s. Resultado de ${13*A} s.`,' s',A)
 }
 switch(l){
  case 0:return coin(`Três entregas de ${A} créditos e uma taxa única de ${B}. Qual o custo total?`,3*A+B,'A taxa é cobrada uma só vez.',`3 × ${A} + ${B} = ${A*3+B}.`)
  case 1:return coin(`Uma vela custa ${A*10} créditos e tem 10% de desconto. Quanto se paga?`,A*9,'Retire um décimo do preço.',`${A*10} − ${A} = ${A*9}.`)
  case 2:return coin(`Temos ${C} créditos para a viagem e gastamos ${B} no cais. Quanto sobra?`,A,'Tire a despesa do saldo.',`${C} − ${B} = ${A}.`)
  case 3:return coin(`O barco rende ${A+C} por viagem e gasta ${C}. Qual o lucro em ${B} viagens?`,A*B,'Ache o lucro de uma viagem antes de multiplicar.',`São ${A} × ${B} = ${A*B} créditos.`)
  case 4:return coin(`O farol serve a ${A} navios. Dividam a conta de ${A*B} em partes iguais. Quanto cada um paga?`,B,'Divida a conta pelo número de navios.',`${A*B} ÷ ${A} = ${B}.`)
  case 5:return coin(`Cada fio custa ${A} créditos. Quanto custam dois?`,A*2,'Some duas vezes o mesmo preço.',`${A} + ${A} = ${A*2}.`)
  case 6:return coin(`A banda tinha ${4*C} créditos e guardou 25% para amanhã. Quanto guardou?`,C,'25% é a quarta parte.',`${4*C} ÷ 4 = ${C}.`)
  case 7:return ['Só dá para pagar o conserto do barco ou um show. Pagando o conserto, de que o grupo abre mão?','Do show','Do conserto','De nada','A alternativa sacrificada é o custo de oportunidade.','Pense na outra opção que o dinheiro compraria.']
  case 8:return coin(`Poupe ${B} créditos por dia durante ${A} dias. Quanto juntará se começar do zero?`,A*B,'Some o mesmo valor a cada dia.',`${B} × ${A} = ${A*B}.`)
  case 9:return coin(`O casco vale ${A*20}. O seguro cobre metade do valor. Quanto fica por cobrir?`,10*A,'Divida o valor em duas partes.',`${A*20} ÷ 2 = ${10*A}.`)
  case 10:return coin(`A expedição tem ${C*10} créditos. Após gastar 20%, quanto resta?`,C*8,'Se gastar um quinto, sobram quatro.',`80% de ${C*10} são ${C*8}.`)
  case 11:return coin(`Cada mapa custa ${A} créditos e a tripulação compra três. Quanto vai gastar?`,3*A,'São três compras iguais.',`${A} × 3 = ${3*A}.`)
  case 12:return count(`Uma bateria custa ${C*A} e poupa ${A} por noite. Em quantas noites cobre o custo?`,C,'Divida o custo pela economia por noite.',`${C*A} ÷ ${A} = ${C} noites.`)
  case 13:return ['A produção de energia cai e a procura fica igual. Sem controle de preços, o preço tende a…','Subir','Cair','Zerar','Com menor oferta e a mesma demanda, aumenta a disputa pela energia.','Pense em mais gente disputando menos energia.']
  case 14:return coin(`No mercado, o mesmo pacote custa ${C} ou ${B} créditos. Quanto se economiza no mais barato?`,A,'Compare os preços por subtração.',`${C} − ${B} = ${A}.`)
  case 15:return coin(`O baile vendeu ${A} ingressos por ${C} cada. As despesas foram ${B}. Qual o lucro?`,A*C-B,'Some as vendas e tire as despesas.',`${A} × ${C} − ${B} = ${A*C-B}.`)
  case 16:return coin(`Aplicando ${A*100} créditos a 5% por um único período, quanto se ganha de juros?`,A*5,'Ganhe cinco a cada cem, sem contar o depósito.',`5 × ${A} = ${5*A} créditos de juros.`)
  case 17:return coin(`O rei entrega ${C} créditos e o trio já tinha ${A}. Qual o novo saldo?`,A+C,'Junte as duas quantias.',`${C} + ${A} = ${C+A}.`)
  case 18:return count(`A forja tem custo fixo de ${A*B}. Cada peça dá ${B} após pagar materiais. Quantas peças cobrem o custo fixo?`,A,'Divida o que falta pelo ganho de cada peça.',`${A*B} ÷ ${B} = ${A} peças.`)
  default:return ['O sino precisa de um reparo urgente e a cidade quer uma festa. Como evitar gastar o dinheiro duas vezes?','Reservar o reparo primeiro','Gastar tudo na festa','Ignorar o reparo','O orçamento prioriza o essencial. O que sobra pode financiar a festa.','Qual gasto protege as três cidades amanhã?']
 }
}
