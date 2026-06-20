import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Document } from './document.entity';

@Entity('properties')
export class Property {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  documentId: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column()
  address: string;

  @Column()
  @Index()
  city: string;

  @Column()
  @Index()
  state: string;

  @Column({ default: 'Nigeria' })
  country: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  @Column({ nullable: true })
  @Index()
  parcelId: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  areaSize: number;

  @Column({ nullable: true })
  areaUnit: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToOne(() => Document, (doc) => doc.property)
  @JoinColumn({ name: 'documentId' })
  document: Document;
}