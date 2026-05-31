import { Injectable } from '@nestjs/common';
import Tesseract from 'tesseract.js';

@Injectable()
export class OcrService {
  async extractText(file: Express.Multer.File): Promise<string> {
    const { data: { text } } = await Tesseract.recognize(
      file.buffer,
      'eng',
    );
    return text;
  }
}