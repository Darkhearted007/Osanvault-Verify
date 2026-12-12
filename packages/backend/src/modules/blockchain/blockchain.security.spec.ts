import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@osanvault/shared';
import { RolesGuard } from '../../common/guards/roles.guard';
import { BlockchainService } from './blockchain.service';

describe('D.004-E blockchain write controls', () => {
  describe('RolesGuard', () => {
    const handler = () => undefined;
    const controller = class {};
    const context = (user?: { role: UserRole }) => ({
      getHandler: () => handler,
      getClass: () => controller,
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    }) as any;

    it('allows an ADMIN when ADMIN is required', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([UserRole.ADMIN]),
      } as unknown as Reflector;
      const guard = new RolesGuard(reflector);
      expect(guard.canActivate(context({ role: UserRole.ADMIN }))).toBe(true);
    });

    it('rejects a non-admin when ADMIN is required', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([UserRole.ADMIN]),
      } as unknown as Reflector;
      const guard = new RolesGuard(reflector);
      expect(() => guard.canActivate(context({ role: UserRole.USER }))).toThrow(
        ForbiddenException,
      );
    });

    it('rejects a missing authenticated user when a role is required', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([UserRole.ADMIN]),
      } as unknown as Reflector;
      const guard = new RolesGuard(reflector);
      expect(() => guard.canActivate(context())).toThrow(ForbiddenException);
    });
  });

  describe('BlockchainService write kill switch', () => {
    it('rejects registration while blockchain writes are disabled', async () => {
      const config = {
        get: jest.fn((_key: string, fallback?: unknown) =>
          _key === 'blockchain.writesEnabled' ? false : fallback,
        ),
      };
      const service = new BlockchainService(config as any);

      await expect(
        service.registerDocument('a'.repeat(64), 'ipfs://metadata'),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });
});
