import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { FraudAlertSeverity, FraudAlertType } from '@osanvault/shared';
import { Document } from './document.entity';

@Entity('fraud_alerts')
export class FraudAlert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  documentId: string;

  @Column({
    type: 'enum',
    enum: FraudAlertType,
  })
  alertType: FraudAlertType;

  @Column({
    type: 'enum',
    enum: FraudAlertSeverity,
  })
  severity: FraudAlertSeverity;

  @Column()
  description: string;

  @Column({ type: 'jsonb', nullable: true })
  details: Record<string, unknown>;

  @Column({ default: false })
  resolved: boolean;

  @Column({ nullable: true })
  resolvedById: string;

  @Column({ nullable: true })
  resolvedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Document, (doc) => doc.fraudAlerts)
  @JoinColumn({ name: 'documentId' })
  document: Document;
}