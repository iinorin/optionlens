import { parse } from 'csv-parse/sync';

export interface OptionChainRow {
  symbol: string;
  expiry: string;
  strike: number;
  type: 'CE' | 'PE';
  ltp: number;
  bid: number;
  ask: number;
  oi: number;
}

export interface CsvValidationError {
  row: number;
  field: string;
  message: string;
}

export interface CsvValidationResult {
  rows: OptionChainRow[];
  errors: CsvValidationError[];
}

const REQUIRED_HEADERS = [
  'symbol',
  'expiry',
  'strike',
  'type',
  'ltp',
  'bid',
  'ask',
  'oi',
];

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function parseNumber(
  value: string,
  row: number,
  field: string,
  errors: CsvValidationError[],
): number | null {
  if (value.trim() === '') {
    errors.push({
      row,
      field,
      message: `${field} is required.`,
    });

    return null;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    errors.push({
      row,
      field,
      message: `${field} must be a valid number.`,
    });

    return null;
  }

  if (number < 0) {
    errors.push({
      row,
      field,
      message: `${field} cannot be negative.`,
    });

    return null;
  }

  return number;
}

export function parseAndValidateOptionChainCsv(
  csvText: string,
): CsvValidationResult {
  const errors: CsvValidationError[] = [];
  const rows: OptionChainRow[] = [];

  let records: string[][];

  try {
    records = parse(csvText, {
      bom: true,
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
    });
  } catch (error) {
    return {
      rows: [],
      errors: [
        {
          row: 1,
          field: 'csv',
          message:
            error instanceof Error
              ? error.message
              : 'Unable to parse CSV file.',
        },
      ],
    };
  }

  if (records.length === 0) {
    return {
      rows: [],
      errors: [
        {
          row: 1,
          field: 'header',
          message: 'CSV file is empty.',
        },
      ],
    };
  }

  const headers = records[0].map((header) =>
    header.trim().toLowerCase(),
  );

  const headerIndexes = new Map<string, number>();

  headers.forEach((header, index) => {
    if (headerIndexes.has(header)) {
      errors.push({
        row: 1,
        field: header,
        message: `Duplicate column "${header}".`,
      });
    } else {
      headerIndexes.set(header, index);
    }
  });

  for (const requiredHeader of REQUIRED_HEADERS) {
    if (!headerIndexes.has(requiredHeader)) {
      errors.push({
        row: 1,
        field: requiredHeader,
        message: `Missing required column "${requiredHeader}".`,
      });
    }
  }

  if (errors.length > 0) {
    return { rows, errors };
  }

  const seenContracts = new Set<string>();

  for (let index = 1; index < records.length; index++) {
    const record = records[index];

    // CSV row numbers include the header row.
    const rowNumber = index + 1;

    if (record.length !== headers.length) {
      errors.push({
        row: rowNumber,
        field: 'row',
        message: `Expected ${headers.length} columns but found ${record.length}.`,
      });

      continue;
    }

    const getValue = (field: string): string =>
      record[headerIndexes.get(field)!]?.trim() ?? '';

    const symbol = getValue('symbol').toUpperCase();
    const expiry = getValue('expiry');
    const optionType = getValue('type').toUpperCase();

    let rowIsValid = true;

    if (!symbol) {
      errors.push({
        row: rowNumber,
        field: 'symbol',
        message: 'Symbol is required.',
      });

      rowIsValid = false;
    }

    if (!isValidDate(expiry)) {
      errors.push({
        row: rowNumber,
        field: 'expiry',
        message: 'Expiry must be a valid date in YYYY-MM-DD format.',
      });

      rowIsValid = false;
    }

    if (optionType !== 'CE' && optionType !== 'PE') {
      errors.push({
        row: rowNumber,
        field: 'type',
        message: 'Option type must be CE or PE.',
      });

      rowIsValid = false;
    }

    const strike = parseNumber(
      getValue('strike'),
      rowNumber,
      'strike',
      errors,
    );

    const ltp = parseNumber(
      getValue('ltp'),
      rowNumber,
      'ltp',
      errors,
    );

    const bid = parseNumber(
      getValue('bid'),
      rowNumber,
      'bid',
      errors,
    );

    const ask = parseNumber(
      getValue('ask'),
      rowNumber,
      'ask',
      errors,
    );

    const oi = parseNumber(
      getValue('oi'),
      rowNumber,
      'oi',
      errors,
    );

    if (
      strike === null ||
      ltp === null ||
      bid === null ||
      ask === null ||
      oi === null
    ) {
      rowIsValid = false;
    }

    if (strike !== null && strike <= 0) {
      errors.push({
        row: rowNumber,
        field: 'strike',
        message: 'Strike must be greater than zero.',
      });

      rowIsValid = false;
    }

    if (oi !== null && !Number.isInteger(oi)) {
      errors.push({
        row: rowNumber,
        field: 'oi',
        message: 'Open interest must be a whole number.',
      });

      rowIsValid = false;
    }

    if (bid !== null && ask !== null && bid > ask) {
      errors.push({
        row: rowNumber,
        field: 'bid',
        message: 'Bid cannot be greater than ask.',
      });

      rowIsValid = false;
    }

    if (!rowIsValid) {
      continue;
    }

    const contractKey =
      `${symbol}|${expiry}|${strike}|${optionType}`;

    if (seenContracts.has(contractKey)) {
      errors.push({
        row: rowNumber,
        field: 'strike',
        message:
          'Duplicate contract for this symbol, expiry, strike and option type.',
      });

      continue;
    }

    seenContracts.add(contractKey);

    rows.push({
      symbol,
      expiry,
      strike: strike!,
      type: optionType as 'CE' | 'PE',
      ltp: ltp!,
      bid: bid!,
      ask: ask!,
      oi: oi!,
    });
  }

  return { rows, errors };
}