import {
  IsString,
  IsEnum,
  IsOptional,
  IsNumber,
  IsHexadecimal,
  IsNotEmpty,
  Min,
  Max,
  Matches,
  MaxLength,
  MinLength,
  Length,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DocumentType } from '@osanvault/shared';

export class CreateDocumentDto {
  @ApiProperty({ example: 'Land Title Deed', description: 'Document title' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(255)
  title: string;

  @ApiProperty({ required: false, description: 'Optional document description' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiProperty({ enum: DocumentType, description: 'Type of property document' })
  @IsEnum(DocumentType)
  documentType: DocumentType;

  @ApiProperty({
    example: 'abc123def456...',
    description: 'SHA-256 hash of the file (64 hex chars)',
  })
  @IsString()
  @IsHexadecimal()
  @IsNotEmpty()
  @Length(64, 64, { message: 'fileHash must be a 64-character SHA-256 hex string' })
  fileHash: string;

  @ApiProperty({ example: 'https://storage.example.com/doc.pdf', description: 'S3/R2 file URL' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  fileUrl: string;

  @ApiProperty({ example: 1048576, description: 'File size in bytes' })
  @IsNumber()
  @Min(1)
  @Max(104857600, { message: 'File size must not exceed 100MB' })
  fileSize: number;

  @ApiProperty({ example: 'application/pdf', description: 'MIME type of the file' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^(application\/pdf|image\/(jpeg|png|tiff)|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/, {
    message: 'mimeType must be one of: application/pdf, image/jpeg, image/png, image/tiff, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })
  mimeType: string;

  @ApiProperty({ required: false, description: 'Original filename' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  originalFileName?: string;

  @ApiProperty({ required: false, description: 'Optional metadata JSON' })
  @IsOptional()
  metadata?: Record<string, unknown>;
}

export { CreateDocumentDto };