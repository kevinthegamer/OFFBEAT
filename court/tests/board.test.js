import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dailyBoard} from '../schedule.js';
import {questions} from '../questions.js';
import {matches} from '../matcher.js';
test('six daily sets cover all 42 clues exactly once',()=>{
 const boards=Array.from({length:6},(_,i)=>dailyBoard(questions,'2026-12-'+(16+i)));
 assert.equal(new Set(boards.flat()).size,42);
 for(const board of boards){
   assert.equal(board.length,7);
   for(const q of board){
     assert.ok(matches(q.answer,q));
     assert.ok(!matches('',q));
     assert.ok(q.clue.length<=125);
   }
 }
});
