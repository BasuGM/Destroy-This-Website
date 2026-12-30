import test from 'node:test'
import assert from 'node:assert/strict'
import {progress,shortcut} from './game.ts'
import {field,cap} from './fields.ts'
const origin={x:0,y:0}, right={x:75,y:0}
test('only mapped shortcuts',()=>{
 assert.equal(shortcut('5'),'Black Hole'); assert.equal(shortcut('R'),'Restore'); assert.equal(shortcut('6'),undefined)
})
test('damage counts once, includes consumption and clears',()=>{
 const p=progress(['a','b'])
 p.record('a',23);p.record('other',99);assert.equal(p.read().percent,0)
 p.record('a',24);p.record('a',50);assert.equal(p.read().percent,50)
 p.record('b',0,true);assert.equal(p.read().percent,100)
 p.reset();assert.equal(p.read().percent,0);assert.equal(p.read().title,'Forma')
})
test('field directions, core and cutoff',()=>{
 assert.ok(field('Bomb',origin,right).x>0);assert.ok(field('Magnet',origin,right).x<0)
 assert.ok(field('Black Hole',origin,right).y>0);assert.ok(field('Black Hole',origin,origin).consume)
 assert.equal(field('Bomb',origin,right,75).x,0)
 assert.ok(Number.isFinite(field('Bomb',origin,origin).x))
})
test('throw limit',()=>assert.deepEqual(cap({x:30,y:40},10),{x:6,y:8}))
