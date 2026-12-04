import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { randomUUID } from 'node:crypto';
import { Model } from 'mongoose';

import {
  OptionChainRow,
  parseAndValidateOptionChainCsv,
} from './option-chain-csv.js';
import { OptionContract } from './schemas/option-contract.schema.js';

@Injectable()
export class MarketDataService {
  constructor(
    @InjectModel(OptionContract.name)
    private readonly optionContractModel: Model<OptionContract>,
  ) {}

  validateCsv(csvText: string) {
    return parseAndValidateOptionChainCsv(csvText);
  }

  async saveContracts(rows: OptionChainRow[]) {
    const uploadId = randomUUID();

    const documents = rows.map((row) => ({
      ...row,
      uploadId,
    }));

    if (documents.length > 0) {
      await this.optionContractModel.insertMany(documents);
    }

    return {
      uploadId,
      storedCount: documents.length,
    };
  }
}