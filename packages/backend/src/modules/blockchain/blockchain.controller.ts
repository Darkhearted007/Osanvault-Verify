import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BlockchainService } from './blockchain.service';

@ApiTags('Blockchain')
@Controller('blockchain')
export class BlockchainController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Get('health')
  @ApiOperation({ summary: 'Check blockchain connection health' })
  async getHealth() {
    return this.blockchainService.getHealth();
  }

  @Post('register')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Register a document hash on the blockchain' })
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
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke a document on the blockchain' })
  async revokeDocument(@Param('tokenId') tokenId: number) {
    return this.blockchainService.revokeDocument(tokenId);
  }
}