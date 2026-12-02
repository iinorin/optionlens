import { Injectable } from '@nestjs/common';
import { parseAndValidateOptionChainCsv } from './option-chain-csv.js';

@Injectable()
export class MarketDataService {
  validateCsv(csvText: string) {
    return parseAndValidateOptionChainCsv(csvText);
  }
}