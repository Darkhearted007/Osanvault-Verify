import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import { Document } from '../../database/entities/document.entity';
import { DocumentStatus, DocumentType } from '@osanvault/shared';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private readonly documentsRepository: Repository<Document>,
  ) {}

  async create(dto: {
    userId: string;
    title: string;
    description?: string;
    documentType: DocumentType;
    fileHash: string;
    fileUrl: string;
    fileSize: number;
    mimeType: string;
    originalFileName: string;
    metadata?: Record<string, unknown>;
  }): Promise<Document> {
    // Check for duplicate document (by hash)
    const existing = await this.findByHash(dto.fileHash);
    if (existing) {
      throw new ConflictException('Document with this hash already exists');
    }

    const doc = this.documentsRepository.create(dto);
    return this.documentsRepository.save(doc);
  }

  async findById(id: string): Promise<Document | null> {
    return this.documentsRepository.findOne({
      where: { id },
      relations: ['user', 'property', 'verifications'],
    });
  }

  async findByHash(fileHash: string): Promise<Document | null> {
    return this.documentsRepository.findOne({
      where: { fileHash },
      relations: ['user', 'property'],
    });
  }

  async findAllByUser(userId: string, page = 1, limit = 20) {
    const [docs, total] = await this.documentsRepository.findAndCount({
      where: { userId },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { documents: docs, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findAll(page = 1, limit = 20, status?: DocumentStatus) {
    const where = status ? { status } : {};
    const [docs, total] = await this.documentsRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['user'],
    });

    return { documents: docs, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateBlockchainTx(id: string, txHash: string, tokenId: string): Promise<Document> {
    const doc = await this.findById(id);
    if (!doc) throw new NotFoundException('Document not found');

    doc.blockchainTxHash = txHash;
    doc.blockchainTokenId = tokenId;
    return this.documentsRepository.save(doc);
  }

  async updateStatus(id: string, status: DocumentStatus): Promise<Document> {
    const doc = await this.findById(id);
    if (!doc) throw new NotFoundException('Document not found');

    doc.status = status;
    return this.documentsRepository.save(doc);
  }

  async remove(id: string): Promise<void> {
    const result = await this.documentsRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Document not found');
    }
  }

  /**
   * Compute SHA-256 hash of a file buffer
   */
  static computeFileHash(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  /**
   * Compute SHA-256 hash of a readable stream
   */
  static computeHashStream(stream: NodeJS.ReadableStream): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      stream.on('data', (chunk: Buffer) => hash.update(chunk));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }
}