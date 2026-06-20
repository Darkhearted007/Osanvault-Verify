import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FraudAlert } from '../../database/entities/fraud-alert.entity';
import { Document } from '../../database/entities/document.entity';
import { FraudAlertSeverity, FraudAlertType, DocumentStatus } from '@osanvault/shared';

@Injectable()
export class FraudService {
  private readonly logger = new Logger(FraudService.name);

  constructor(
    @InjectRepository(FraudAlert)
    private readonly fraudRepository: Repository<FraudAlert>,
    @InjectRepository(Document)
    private readonly documentsRepository: Repository<Document>,
  ) {}

  /**
   * Check a document for potential fraud indicators
   */
  async analyzeDocument(documentId: string): Promise<FraudAlert[]> {
    const document = await this.documentsRepository.findOne({
      where: { id: documentId },
      relations: ['user'],
    });

    if (!document) {
      throw new Error('Document not found');
    }

    const alerts: FraudAlert[] = [];
    const hash = document.fileHash;

    // 1. Duplicate document detection
    const duplicates = await this.documentsRepository.find({
      where: { fileHash: hash },
    });

    if (duplicates.length > 1) {
      const alert = await this.createAlert({
        documentId,
        alertType: FraudAlertType.DUPLICATE_DOCUMENT,
        severity: FraudAlertSeverity.HIGH,
        description: `Document hash found in ${duplicates.length} records`,
        details: { duplicateIds: duplicates.map((d) => d.id) },
      });
      alerts.push(alert);
    }

    // 2. Rapid re-registration check
    const recentDocs = await this.documentsRepository
      .createQueryBuilder('doc')
      .where('doc.userId = :userId', { userId: document.userId })
      .andWhere('doc.createdAt > :timeAgo', {
        timeAgo: new Date(Date.now() - 24 * 60 * 60 * 1000),
      })
      .getCount();

    if (recentDocs > 5) {
      const alert = await this.createAlert({
        documentId,
        alertType: FraudAlertType.SUSPICIOUS_TRANSFER,
        severity: FraudAlertSeverity.MEDIUM,
        description: `User registered ${recentDocs} documents in 24 hours`,
        details: { count: recentDocs, userId: document.userId },
      });
      alerts.push(alert);
    }

    return alerts;
  }

  /**
   * Flag a potential fraud
   */
  async createAlert(data: {
    documentId: string;
    alertType: FraudAlertType;
    severity: FraudAlertSeverity;
    description: string;
    details?: Record<string, unknown>;
  }): Promise<FraudAlert> {
    const alert = this.fraudRepository.create({
      ...data,
      resolved: false,
    });

    const saved = await this.fraudRepository.save(alert);
    this.logger.warn(`Fraud alert created: ${alert.alertType} (${alert.severity})`);
    return saved;
  }

  /**
   * Resolve a fraud alert
   */
  async resolveAlert(alertId: string, resolvedById: string): Promise<FraudAlert> {
    const alert = await this.fraudRepository.findOne({ where: { id: alertId } });
    if (!alert) {
      throw new Error('Alert not found');
    }

    alert.resolved = true;
    alert.resolvedById = resolvedById;
    alert.resolvedAt = new Date();

    return this.fraudRepository.save(alert);
  }

  /**
   * Get all fraud alerts with pagination
   */
  async findAll(page = 1, limit = 20, resolved?: boolean) {
    const where = resolved !== undefined ? { resolved } : {};
    const [alerts, total] = await this.fraudRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['document'],
    });

    return { alerts, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  /**
   * Get statistics about fraud alerts
   */
  async getStats() {
    const total = await this.fraudRepository.count();
    const unresolved = await this.fraudRepository.count({ where: { resolved: false } });
    const bySeverity = await this.fraudRepository
      .createQueryBuilder('alert')
      .select('alert.severity', 'severity')
      .addSelect('COUNT(*)', 'count')
      .groupBy('alert.severity')
      .getRawMany();

    return { total, unresolved, bySeverity };
  }
}