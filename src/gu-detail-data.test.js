import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GU_ACTUAL_COST,
  GU_COST_ITEMS,
  computeSchemeSettlement,
  computeCostBreakdown,
  getSchemeComparison,
} from './gu-detail-data.js';

test('computes FM13 settlement matching screenshot exactly', () => {
  const s = computeSchemeSettlement('FM13');
  assert.equal(s.rw, 2.65);
  assert.equal(s.standardPay, 33920.0);
  assert.equal(s.actualCost, 31130.5);
  assert.equal(s.balance, 2789.5);
  assert.equal(s.isGain, true);
  assert.equal(s.ratioLabel, '正常倍率');
});

test('computes FM15 downgrade settlement accurately', () => {
  const s = computeSchemeSettlement('FM15');
  assert.equal(s.rw, 2.21);
  assert.equal(s.standardPay, 28288.0);
  assert.equal(s.actualCost, 31130.5);
  assert.equal(s.balance, -2842.5);
  assert.equal(s.isGain, false);
});

test('cost breakdown sums exactly to actual cost', () => {
  const breakdown = computeCostBreakdown(GU_COST_ITEMS);
  assert.equal(breakdown.total, GU_ACTUAL_COST);
  assert.equal(breakdown.items.length, 6);
});

test('scheme comparison reports exact deltas', () => {
  const diff = getSchemeComparison();
  assert.equal(diff.payDiff, 5632.0);
  assert.equal(diff.rwDiff, 0.44);
  assert.equal(diff.balanceDiff, 5632.0);
});
