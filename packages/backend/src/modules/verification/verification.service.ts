import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Verification } from '../../database/entities/verification.entity';
import { DocumentsService } from '../documents/documents.service';
import { VerificationResult, DocumentStatus } from '@osanvault/shared';

@Injectable()
export class VerificationService {
  constructor(
    @InjectRepository(Verification)
    private readonly verificationRepository: Repository<Verification>,
    private readonly documentsService: DocumentsService,
  ) {}

  /**
   * Verify a document by comparing its computed hash against the stored hash
   */
  async verifyDocument(documentId: string, computedHash?: string): Promise<{
    result: VerificationResult;
    verification: Verification;
    document?: any;
  }> {
    const document = await this.documentsService.findById(documentId);
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    let result: VerificationResult;
    const originalHash = document.fileHash;

    if (computedHash) {
      // Hash-based verification
      result = computedHash === originalHash
        ? VerificationResult.VALID
        : VerificationResult.TAMPERED;
    } else {
      // Simple existence check
      result = document.status === DocumentStatus.ACTIVE
        ? VerificationResult.VALID
        : VerificationResult.REVOKED;
    }

    const verification = this.verificationRepository.create({
      documentId: document.id,
      result,
      originalHash,
      computedHash: computedHash ?? null,
      blockchainVerified: false,
    });

    await this.verificationRepository.save(verification);

    return {
      result,
      verification,
      document: {
        id: document.id,
        title: document.title,
        documentType: document.documentType,
        status: document.status,
        createdAt: document.createdAt,
      },
    };
  }

  /**
   * Public verification endpoint - no auth required
   */
  async verifyByHash(fileHash: string): Promise<{
    result: VerificationResult;
    document?: any;
  }> {
    const document = await this.documentsService.findByHash(fileHash);
    if (!document) {
      return { result: VerificationResult.NOT_FOUND };
    }

    const result = document.status === DocumentStatus.ACTIVE
      ? VerificationResult.VALID
      : VerificationResult.REVOKED;

    // Record the public verification
    const verification = this.verificationRepository.create({
      documentId: document.id,
      result,
      originalHash: fileHash,
      computedHash: fileHash,
      blockchainVerified: false,
      ipAddress: 'public',
    });
    await this.verificationRepository.save(verification);

    return {
      result,
      document: {
        id: document.id,
        title: document.title,
        documentType: document.documentType,
        status: document.status,
        createdAt: document.createdAt,
        blockchainTxHash: document.blockchainTxHash,
        blockchainTokenId: document.blockchainTokenId,
      },
    };
  }

  async getVerificationHistory(documentId: string, page = 1, limit = 20) {
    const [verifications, total] = await this.verificationRepository.findAndCount({
      where: { documentId },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { verifications, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}