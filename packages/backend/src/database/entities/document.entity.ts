import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { DocumentStatus, DocumentType } from '@osanvault/shared';
import { User } from './user.entity';
import { Property } from './property.entity';
import { Verification } from './verification.entity';
import { OwnershipRecord } from './ownership-record.entity';
import { FraudAlert } from './fraud-alert.entity';

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  userId: string;

  @Column()
  title: string;

  @Column({ nullable })
  description: string;

  @Column({
    type: 'enum',
    enum: DocumentType,
  })
  documentType: DocumentType;

  @Column({
    type: 'enum',
    enum: DocumentStatus,
    default: DocumentStatus.ACTIVE,
  })
  status: DocumentStatus;

  @Column()
  @Index()
  fileHash: string;

  @Column()
  fileUrl: string;

  @Column({ type: 'bigint' })
  fileSize: number;

  @Column()
  mimeType: string;

  @Column({ nullable: true })
  blockchainTxHash: string;

  @Column({ nullable: true })
  blockchainTokenId: string;

  @Column({ nullable: true })
  @Index()
  propertyId: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @Column({ nullable: true })
  originalFileName: string;

  @Column({ nullable: true })
  ocrText: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.documents)
  @JoinColumn({ name: 'userId' })
  user: User;

  @OneToOne(() => Property, (prop) => prop.document)
  property: Property;

  @OneToMany(() => Verification, (ver) => ver.document)
  verifications: Verification[];

  @OneToMany(() => OwnershipRecord, (rec) => rec.document)
  ownershipRecords: OwnershipRecord[];

  @OneToMany(() => FraudAlert, (alert) => alert.document)
  fraudAlerts: FraudAlert[];
}