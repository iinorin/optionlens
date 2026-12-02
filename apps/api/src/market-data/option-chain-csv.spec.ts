import { describe, expect, it } from 'vitest';

import {
  parseAndValidateOptionChainCsv,
} from './option-chain-csv.js';

describe('Option chain CSV validator', () => {
  const validCsv = `symbol,expiry,strike,type,ltp,bid,ask,oi
NIFTY,2026-12-10,26000,CE,125.5,124,126,125000
NIFTY,2026-12-10,26000,PE,110,109,111,95000`;

  it('parses a valid CSV file', () => {
    const result =
      parseAndValidateOptionChainCsv(validCsv);

    expect(result.errors).toHaveLength(0);
    expect(result.rows).toHaveLength(2);

    expect(result.rows[0]).toEqual({
      symbol: 'NIFTY',
      expiry: '2026-12-10',
      strike: 26000,
      type: 'CE',
      ltp: 125.5,
      bid: 124,
      ask: 126,
      oi: 125000,
    });
  });

  it('reports missing required headers', () => {
    const csv = `symbol,expiry,strike,type
NIFTY,2026-12-10,26000,CE`;

    const result =
      parseAndValidateOptionChainCsv(csv);

    expect(result.errors).toContainEqual(
      expect.objectContaining({
        row: 1,
        field: 'ltp',
      }),
    );
  });

  it('rejects negative prices', () => {
    const csv = `symbol,expiry,strike,type,ltp,bid,ask,oi
NIFTY,2026-12-10,26000,CE,-10,9,11,100`;

    const result =
      parseAndValidateOptionChainCsv(csv);

    expect(result.errors).toContainEqual(
      expect.objectContaining({
        row: 2,
        field: 'ltp',
      }),
    );
  });

  it('rejects bid greater than ask', () => {
    const csv = `symbol,expiry,strike,type,ltp,bid,ask,oi
NIFTY,2026-12-10,26000,CE,10,12,11,100`;

    const result =
      parseAndValidateOptionChainCsv(csv);

    expect(result.errors).toContainEqual(
      expect.objectContaining({
        row: 2,
        field: 'bid',
      }),
    );
  });

  it('rejects duplicate contracts', () => {
    const csv = `symbol,expiry,strike,type,ltp,bid,ask,oi
NIFTY,2026-12-10,26000,CE,10,9,11,100
NIFTY,2026-12-10,26000,CE,12,11,13,200`;

    const result =
      parseAndValidateOptionChainCsv(csv);

    expect(result.errors).toContainEqual(
      expect.objectContaining({
        row: 3,
        message: expect.stringContaining('Duplicate'),
      }),
    );
  });

  it('reports invalid expiry dates', () => {
    const csv = `symbol,expiry,strike,type,ltp,bid,ask,oi
NIFTY,2026-02-30,26000,CE,10,9,11,100`;

    const result =
      parseAndValidateOptionChainCsv(csv);

    expect(result.errors).toContainEqual(
      expect.objectContaining({
        row: 2,
        field: 'expiry',
      }),
    );
  });
});