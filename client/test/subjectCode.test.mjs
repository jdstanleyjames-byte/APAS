import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestSubjectCode } from '../src/components/settings/subjectCode.js';

test('suggestSubjectCode normalizes configured subject names', () => {
 const cases=[['Mathematics','MATH'],['english','ENG'],['SCIENCE','SCI'],['Social-Science','SST'],['computer science','CS'],['Physical Education','PE']];
 for(const [name,code] of cases) assert.equal(suggestSubjectCode(name),code);
});
