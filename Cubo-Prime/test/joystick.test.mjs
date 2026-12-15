import test from 'node:test'
import assert from 'node:assert/strict'
import {direction} from '../client/joystick.js'
test('tremores no centro não deslocam o herói e um pequeno desvio não muda de rua',()=>{
 for(const diameter of [124,144,160,174,188,209]){
    assert.deepEqual(direction(2,-3,diameter),[0,0])
    assert.deepEqual(direction(4,-55,diameter),[0,-1])
    assert.deepEqual(direction(-57,5,diameter),[-1,0])
    assert.deepEqual(direction(0,57,diameter),[0,1])
 }
})
test('movimento progressivo em qualquer tamanho, diagonal com a mesma velocidade e sem ultrapassar o máximo',()=>{
 for(const diameter of [125,154,168,192,214]){
   let prior=0
   for(let x=0;x<=180;x++){
     const speed=Math.hypot(...direction(x,0,diameter))
     const diagonal=Math.hypot(...direction(x/Math.sqrt(2),x/Math.sqrt(2),diameter))
     assert.ok(Math.abs(speed-diagonal)<1e-9)
     assert.ok(speed>=prior&&speed<=1)
     prior=speed
   }
   assert.ok(direction(0,12,diameter)[1]<.27)
   assert.ok(direction(0,22,diameter)[1]>.27)
   assert.equal(direction(0,45,diameter)[1],1)
 }
})
