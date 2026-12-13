import test from 'node:test';
import assert from 'node:assert/strict';
import { validate, analyze } from './server.js';
test('rejects empty source', () => assert.throws(() => validate({ source_code: '', file_name: 'x.cpp' })));
test('accepts frontend request shape', () => {
 const x = validate({ source_code: 'int f(){return 1;}', file_name: 'x.cpp', target: 'xilinx', optimization: 'balanced', dimensions_mm: {length:20,width:15} });
 assert.equal(x.target, 'xilinx');
});
test('does not fabricate resource numbers', async () => {
 const x = await analyze({ source_code: 'int f(){return 1;}', file_name: 'x.cpp' });
 assert.equal(x.resources, null);
 assert.equal(x.portability.executable_generated, false);
});
