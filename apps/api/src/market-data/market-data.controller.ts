import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Buffer } from 'node:buffer';

import { MarketDataService } from './market-data.service.js';

interface UploadedCsvFile {
  originalname: string;
  buffer: Buffer;
}

@Controller('market-data')
export class MarketDataController {
  constructor(private readonly marketDataService: MarketDataService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter: (_request, file, callback) => {
        const isCsv = file.originalname.toLowerCase().endsWith('.csv');

        if (!isCsv) {
          callback(
            new BadRequestException('Only CSV files are allowed.'),
            false,
          );
          return;
        }

        callback(null, true);
      },
    }),
  )
  async uploadCsv(@UploadedFile() file: UploadedCsvFile) {
    if (!file) {
      throw new BadRequestException('Please upload a CSV file.');
    }

    const csvText = file.buffer.toString('utf-8');
    const result = this.marketDataService.validateCsv(csvText);

    if (result.errors.length > 0) {
      throw new BadRequestException({
        message: 'CSV validation failed.',
        errors: result.errors,
      });
    }

    const saved = await this.marketDataService.saveContracts(result.rows);

    return {
      success: true,
      message: 'CSV uploaded, validated and saved successfully.',
      rowCount: result.rows.length,
      storedCount: saved.storedCount,
      uploadId: saved.uploadId,
      rows: result.rows,
    };
  }
}