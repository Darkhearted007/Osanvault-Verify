import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Document } from './document.entity';
import { User } from './user.entity';

@Entity('ownership_records')
export class OwnershipRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  documentId: string;

  @Column({ nullable: true })
  fromUserId: string;

  @Column()
  toUserId: string;

  @Column({ default: 'initial' })
  transferType: string;

  @Column({ nullable: true })
  blockchainTxHash: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => Document, (doc) => doc.ownershipRecords)
  @JoinColumn({ name: 'documentId' })
  document: Document;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'fromUserId' })
  fromUser: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'toUserId' })
  toUser: User;
}