import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private provider: string;

  constructor(private configService: ConfigService) {
    this.provider = this.configService.get<string>('storage.provider', 's3');
  }

  /**
   * Compute SHA-256 hash of a file buffer
   */
  computeFileHash(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  /**
   * Generate a signed upload URL for direct-to-S3/R2 upload
   */
  async generateUploadUrl(
    fileName: string,
    contentType: string,
  ): Promise<{
    uploadUrl: string;
    publicUrl: string;
    key: string;
  }> {
    const timestamp = Date.now();
    const sanitized = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `documents/${timestamp}-${sanitized}`;

    if (this.provider === 'r2') {
      return this.generateR2UploadUrl(key, contentType);
    }

    return this.generateS3UploadUrl(key, contentType);
  }

  private async generateS3UploadUrl(
    key: string,
    contentType: string,
  ): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
    const region = this.configService.get<string>('storage.s3.region', 'us-east-1');
    const bucket = this.configService.get<string>('storage.s3.bucket', 'osanvault-documents');
    const publicUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;

    // For local dev, just return a placeholder URL
    return {
      uploadUrl: `/api/upload/local/${key}`,
      publicUrl,
      key,
    };
  }

  private async generateR2UploadUrl(
    key: string,
    contentType: string,
  ): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
    const publicUrl = this.configService.get<string>('storage.r2.publicUrl', '');
    return {
      uploadUrl: `/api/upload/local/${key}`,
      publicUrl: `${publicUrl}/${key}`,
      key,
    };
  }
}