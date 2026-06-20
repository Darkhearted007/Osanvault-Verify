import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { VerificationService } from './verification.service';
import { JwtAuthGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Verification')
@Controller('verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Post('document/:id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify a document by ID (authenticated)' })
  async verifyDocument(
    @Param('id') id: string,
    @Body('computedHash') computedHash?: string,
  ) {
    return this.verificationService.verifyDocument(id, computedHash);
  }

  @Get('hash/:fileHash')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Public verification by document hash' })
  async verifyByHash(@Param('fileHash') fileHash: string) {
    return this.verificationService.verifyByHash(fileHash);
  }

  @Get('document/:id/history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get verification history for a document' })
  async getHistory(
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.verificationService.getVerificationHistory(id, page, limit);
  }
}