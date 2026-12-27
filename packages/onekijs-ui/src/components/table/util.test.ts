import { applyOperator, shouldResetData } from 'onekijs-framework';
import { describe, expect, it } from 'vitest';
import { TableFilterOperator } from './typings';
import { findFilterOperator } from './util';

const operators: TableFilterOperator[] = [
  { text: 'contains', operator: 'i_like', not: false },
  { text: 'does not contain', operator: 'i_like', not: true },
];

describe('findFilterOperator', () => {
  it('finds the operator of a filter that is already set', () => {
    expect(findFilterOperator(operators, { field: 'label', operator: 'i_like', value: 'x' })?.text).toBe('contains');
    expect(findFilterOperator(operators, { field: 'label', operator: 'i_like', value: 'x', not: true })?.text).toBe(
      'does not contain',
    );
    expect(findFilterOperator(operators, { field: 'label', operator: 'sw', value: 'x' })).toBeUndefined();
    expect(findFilterOperator(operators)).toBeUndefined();
  });
});

describe('shouldResetData', () => {
  it('keeps the rows when only the page changes, with or without params', () => {
    const sortBy = [{ id: 'date', field: 'date', dir: 'asc' as const }];
    expect(shouldResetData({ sortBy, limit: 50 }, { sortBy, limit: 50, offset: 50, params: { noCache: 'true' } })).toBe(false);
    expect(shouldResetData({ params: { tenant: 'a' } }, { params: { tenant: 'a', noCache: 'true' } })).toBe(false);
    expect(shouldResetData({}, { params: { tenant: 'a' } })).toBe(true);
    expect(shouldResetData({ params: { tenant: 'a' } }, {})).toBe(true);
  });
});

describe('the case-insensitive operators', () => {
  it('ignore the accents on both sides', () => {
    expect(applyOperator('i_like', 'ADVANCED COATING Liège', 'liege')).toBe(true);
    expect(applyOperator('i_like', 'Chatelet', 'châ')).toBe(true);
    expect(applyOperator('i_sw', 'Œuvre', 'oeu')).toBe(true);
    expect(applyOperator('i_eq', 'Léglise', 'LEGLISE')).toBe(true);
    expect(applyOperator('i_like', 'Verviers', 'liege')).toBe(false);
  });
  it('the others compare the exact text', () => {
    expect(applyOperator('like', 'Liège', 'liege')).toBe(false);
  });
});
