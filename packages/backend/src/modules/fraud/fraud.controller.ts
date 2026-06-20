import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FraudService } from './fraud.service';
import { JwtAuthGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@osanvault/shared';

@ApiTags('Fraud Detection')
@Controller('fraud')
export class FraudController {
  constructor(private readonly fraudService: FraudService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all fraud alerts (admin only)' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('resolved') resolved?: string,
  ) {
    const resolvedBool = resolved !== undefined ? resolved === 'true' : undefined;
    return this.fraudService.findAll(page, limit, resolvedBool);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get fraud detection statistics' })
  async getStats() {
    return this.fraudService.getStats();
  }

  @Post('analyze/:documentId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Analyze a document for fraud indicators' })
  async analyzeDocument(@Param('documentId') documentId: string) {
    return this.fraudService.analyzeDocument(documentId);
  }

  @Post('resolve/:alertId')
  @UseGuards(JwtAuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Resolve a fraud alert' })
  async resolveAlert(
    @Param('alertId') alertId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.fraudService.resolveAlert(alertId, userId);
  }
}