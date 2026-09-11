import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { InitiateTransferDto } from './dto/transfer.dto';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class WalletsService {
  private readonly logger = new Logger(WalletsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * High-Concurrency Transfer Initiation
   * Guaranteed against race conditions and dual-write losses via:
   * 1. Pessimistic Row Lock (SELECT ... FOR UPDATE)
   * 2. Atomic Balance Reservation (available -> locked)
   * 3. Transactional Outbox write in the SAME database transaction
   */
  async initiateTransfer(dto: InitiateTransferDto, traceId: string) {
    const { idempotencyKey, senderWalletId, receiverWalletId, amount, currency } = dto;

    if (senderWalletId === receiverWalletId) {
      throw new BadRequestException('Sender and receiver wallets must be different');
    }

    const transferAmount = new Decimal(amount);

    return this.prisma.$transaction(async (tx) => {
      // 1. Check for existing transfer with identical Idempotency-Key
      const existingTransfer = await tx.transfer.findUnique({
        where: { idempotencyKey },
      });

      if (existingTransfer) {
        this.logger.warn(`Idempotent hit for key: ${idempotencyKey}`);
        return existingTransfer;
      }

      // 2. Pessimistic Row Lock on Sender Wallet to prevent concurrent double-spending
      const [sender]: any[] = await tx.$queryRaw`
        SELECT * FROM "Wallet" 
        WHERE "id" = ${senderWalletId} 
        FOR UPDATE
      `;

      if (!sender) {
        throw new NotFoundException(`Sender wallet ${senderWalletId} not found`);
      }

      if (sender.status !== 'ACTIVE') {
        throw new ConflictException(`Sender wallet is ${sender.status}`);
      }

      const available = new Decimal(sender.availableBalance);
      if (available.lessThan(transferAmount)) {
        throw new BadRequestException(
          `Insufficient funds: Available ${available.toString()}, Requested ${transferAmount.toString()}`,
        );
      }

      // 3. Verify Receiver Wallet exists and is active
      const receiver = await tx.wallet.findUnique({
        where: { id: receiverWalletId },
      });

      if (!receiver) {
        throw new NotFoundException(`Receiver wallet ${receiverWalletId} not found`);
      }

      if (receiver.status !== 'ACTIVE') {
        throw new ConflictException(`Receiver wallet is ${receiver.status}`);
      }

      // 4. Reserve funds: deduct from available, hold in lockedBalance
      await tx.wallet.update({
        where: { id: senderWalletId },
        data: {
          availableBalance: { decrement: transferAmount },
          lockedBalance: { increment: transferAmount },
        },
      });

      // 5. Create Transfer audit record (State: PENDING)
      const transfer = await tx.transfer.create({
        data: {
          idempotencyKey,
          senderWalletId,
          receiverWalletId,
          amount: transferAmount,
          currency,
          status: 'PENDING',
          traceId,
        },
      });

      // 6. Write to Transactional Outbox (Guarantees at-least-once delivery)
      await tx.outboxEvent.create({
        data: {
          aggregateId: transfer.id,
          eventType: 'transfer.initiated',
          payload: {
            transferId: transfer.id,
            idempotencyKey,
            senderWalletId,
            receiverWalletId,
            amount: transfer.amount.toString(),
            currency: transfer.currency,
            traceId,
            timestamp: new Date().toISOString(),
          },
          status: 'PENDING',
          traceId,
        },
      });

      this.logger.log(`Transfer ${transfer.id} initiated and outbox event queued [traceId: ${traceId}]`);
      return transfer;
    });
  }

  /**
   * Saga Compensation: Release locked funds back to sender on transfer failure
   */
  async compensateFailedTransfer(transferId: string, reason: string) {
    return this.prisma.$transaction(async (tx) => {
      const transfer = await tx.transfer.findUnique({ where: { id: transferId } });
      if (!transfer || transfer.status !== 'PENDING') {
        return;
      }

      // Restore locked funds back to available balance
      await tx.wallet.update({
        where: { id: transfer.senderWalletId },
        data: {
          lockedBalance: { decrement: transfer.amount },
          availableBalance: { increment: transfer.amount },
        },
      });

      // Update transfer status to FAILED
      await tx.transfer.update({
        where: { id: transferId },
        data: {
          status: 'FAILED',
          failureReason: reason,
        },
      });

      this.logger.warn(`Transfer ${transferId} compensated: funds unlocked. Reason: ${reason}`);
    });
  }
}
