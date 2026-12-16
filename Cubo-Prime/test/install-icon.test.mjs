import test from 'node:test'
import assert from 'node:assert/strict'
import {canAddIcon} from '../client/address.js'
import {publicOrigin} from '../src/addresses.js'
test('Instalação no iOS apenas no endereço público, fora da Tela de Início',()=>{
 const env={location:{origin:publicOrigin},navigator:{userAgent:'iPhone CriOS/143'}}
 assert.equal(canAddIcon(env),true)
 assert.equal(canAddIcon({...env,location:{origin:'https://outro.test'}}),false)
 assert.equal(canAddIcon({...env,matchMedia:()=>({matches:true})}),false)
 env.navigator.standalone=true
 assert.equal(canAddIcon(env),false)
 env.navigator={userAgent:'Macintosh Safari',platform:'MacIntel',maxTouchPoints:5}
 assert.equal(canAddIcon(env),true)
 env.navigator.maxTouchPoints=0
 assert.equal(canAddIcon(env),false)
 env.navigator={userAgent:'Android Chrome'}
 assert.equal(canAddIcon(env),false)
})
