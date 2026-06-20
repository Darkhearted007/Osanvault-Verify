import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { VerificationResult } from '@osanvault/shared';
import { Document } from './document.entity';
import { User } from './user.entity';

@Entity('verifications')
export class Verification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  documentId: string;

  @Column({
    type: 'enum',
    enum: VerificationResult,
  })
  result: VerificationResult;

  @Column({ nullable: true })
  originalHash: string;

  @Column({ nullable: true })
  computedHash: string;

  @Column({ default: false })
  blockchainVerified: boolean;

  @Column({ nullable: true })
  verifiedById: string;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ type: 'jsonb', nullable: true })
  details: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => Document, (doc) => doc.verifications)
  @JoinColumn({ name: 'documentId' })
  document: Document;

  @ManyToOne(() => User, (user) => user.verifications)
  @JoinColumn({ name: 'verifiedById' })
  verifiedByUser: User;
}