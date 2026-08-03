import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldReplaceDepartmentCode, suggestDepartmentCode } from '../src/components/settings/departmentCode.js';
test('suggestDepartmentCode normalizes common department names with or without Department',()=>{const cases=[['English','ENG'],['English Department','ENG'],['Science','SCI'],['Science Department','SCI'],['Mathematics','MATH'],['Mathematics Department','MATH'],['Social Science','SST'],['Computer Science','CS'],['Physical Education','PE'],['Languages','LANG'],['social-science department','SST'],['  COMPUTER  science  ','CS']];for(const [name,code] of cases)assert.equal(suggestDepartmentCode(name),code)});
test('manual department codes are preserved when the name changes',()=>{assert.equal(shouldReplaceDepartmentCode('Science Department','SCI'),true);assert.equal(shouldReplaceDepartmentCode('Science Department','STEM'),false)});
