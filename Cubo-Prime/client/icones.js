const svg=body=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" fill="currentColor">'+body+'</svg>'
const s=(p,w=2.6)=>'<path d="'+p+'" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
export const signs={
 map:svg('<circle cx="32" cy="32" r="23" fill="none" stroke="currentColor" stroke-width="2.5"/>'+s('M32 2v12M32 50v12M2 32h12M50 32h12')+'<path fill-rule="evenodd" d="m47 15-8 23-23 11 8-23zm-15 12a5 5 0 1 0 .01 10A5 5 0 0 0 32 27Z"/>'),
 warp:svg(s('M11 14a27 27 0 1 0 42 0M19 14a22 22 0 1 0 26 0',2.5)+'<path d="M32 1 39 10 32 19 25 10ZM32 21Q34 32 46 34Q34 36 32 50Q30 36 18 34Q30 32 32 21Z"/>'),
 knight:svg('<path fill-rule="evenodd" d="M16 53Q17 41 32 29L26 30L16 36L9 29L19 14L26 11L26 4L36 9Q59 13 53 52L45 46Q43 34 39 33Q46 46 40 53ZM22 19L31 16L26 21L22 22Z"/><path d="M12 55H52L55 60H9Z"/>'),
 defense:svg('<path fill-rule="evenodd" d="M32 3Q45 11 57 11V28Q57 45 32 62Q7 45 7 28V11Q19 11 32 3ZM32 10Q20 16 13 16L13 27Q13 42 32 55Q51 42 51 27V16Q44 16 32 10Z"/><path d="M32 15Q34 28 47 30Q33 32 32 47Q31 32 17 30Q30 28 32 15Z"/>'),
 fire:svg('<path d="M37 3Q31 14 24 18Q11 28 16 41Q11 38 9 28Q0 58 30 61Q15 49 30 36Q24 50 38 42Q44 38 43 30Q59 50 36 61Q65 56 55 26Q53 32 49 33Q51 21 35 15Q44 13 37 3ZM10 8Q11 15 17 16Q11 17 10 24Q9 17 3 16Q9 15 10 8Z"/>'),
 close:svg(s('M16 16L48 48M16 48L48 16',4)),
 ...LUCIDE
}

signs.king=signs['chess-king']
signs.bow=svg(s('M9 53Q2 46 11 36Q23 20 36 13Q45 4 54 10L9 53ZM14 15L41 42M17 21L15 13L23 16',4)+'<path d="M37 46 48 48 46 37Z"/>')
signs.eclipse=signs['sun-moon']
