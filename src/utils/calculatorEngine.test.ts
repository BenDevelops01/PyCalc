import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendToken,
  applyPercentage,
  backspaceExpression,
  balanceParentheses,
  formatDisplayExpression,
  isValidExpressionInput,
  toggleSignExpression,
} from './calculatorEngine';

test('appendToken handles fresh input and post-evaluation chaining', () => {
  assert.equal(appendToken('0', '7', false, '0'), '7');
  assert.equal(appendToken('0', '.', false, '0'), '0.');
  assert.equal(appendToken('7*8', '+', true, '56'), '56+');
  assert.equal(appendToken('7*8', '9', true, '56'), '9');
});

test('appendToken prevents duplicate decimal points in active number', () => {
  assert.equal(appendToken('3.14', '.', false, '0'), '3.14');
  assert.equal(appendToken('3.14+2', '.', false, '0'), '3.14+2.');
});

test('backspaceExpression removes whole scientific function prefixes cleanly', () => {
  assert.equal(backspaceExpression('sin('), '0');
  assert.equal(backspaceExpression('2+sqrt('), '2+');
  assert.equal(backspaceExpression('42'), '4');
  assert.equal(backspaceExpression('4'), '0');
});

test('toggleSignExpression and balanceParentheses transform expressions accurately', () => {
  assert.equal(toggleSignExpression('42'), '-42');
  assert.equal(toggleSignExpression('-42'), '42');
  assert.equal(toggleSignExpression('sin(30'), '-(sin(30)');
  assert.equal(balanceParentheses('sin(30'), 'sin(30)');
  assert.equal(balanceParentheses('sqrt(abs(-9'), 'sqrt(abs(-9))');
});

test('formatting, percentage, and input validation behave deterministically', () => {
  assert.equal(applyPercentage('50'), '(50) / 100');
  assert.equal(formatDisplayExpression('7*8/2**3'), '7×8÷2^3');
  assert.equal(isValidExpressionInput('  '), false);
  assert.equal(isValidExpressionInput('sin(30)'), true);
});
