import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Document } from './entities/document.entity';
import { Property } from './entities/property.entity';
import { Verification } from './entities/verification.entity';
import { OwnershipRecord } from './entities/ownership-record.entity';
import { FraudAlert } from './entities/fraud-alert.entity';
import { AuditLog } from './entities/audit-log.entity';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Document,
      Property,
      Verification,
      OwnershipRecord,
      FraudAlert,
      AuditLog,
    ]),
  ],
  exports: [
    TypeOrmModule,
  ],
})
export class DatabaseModule {}