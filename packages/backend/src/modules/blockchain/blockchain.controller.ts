import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@osanvault/shared';
import { BlockchainService } from './blockchain.service';
import { JwtAuthGuard, RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Blockchain')
@Controller('blockchain')
export class BlockchainController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Get('health')
  @ApiOperation({ summary: 'Check blockchain connection health' })
  async getHealth() {
    return this.blockchainService.getHealth();
  }

  // Blockchain writes remain disabled unless explicitly enabled by an operator.
  // When enabled, both a valid JWT and the ADMIN role are required.
  @Post('register')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Register a document hash on the blockchain (admin only; feature-flagged)' })
  async registerDocument(
    @Body('fileHash') fileHash: string,
    @Body('metadataUri') metadataUri: string,
  ) {
    return this.blockchainService.registerDocument(fileHash, metadataUri);
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify a document against the blockchain' })
  async verifyDocument(
    @Body('tokenId') tokenId: number,
    @Body('fileHash') fileHash: string,
  ) {
    return this.blockchainService.verifyDocument(tokenId, fileHash);
  }

  @Post('verify-by-hash')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify a document by its hash' })
  async verifyByHash(@Body('fileHash') fileHash: string) {
    return this.blockchainService.verifyDocumentByHash(fileHash);
  }

  @Post('revoke/:tokenId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke a document on the blockchain (admin only; feature-flagged)' })
  async revokeDocument(@Param('tokenId') tokenId: number) {
    return this.blockchainService.revokeDocument(tokenId);
  }
}
