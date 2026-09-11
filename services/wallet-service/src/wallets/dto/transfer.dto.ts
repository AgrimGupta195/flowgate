import { IsNotEmpty, IsNumber, IsPositive, IsString, IsUUID } from 'class-validator';

export class InitiateTransferDto {
  @IsNotEmpty()
  @IsString()
  idempotencyKey: string;

  @IsNotEmpty()
  @IsUUID()
  senderWalletId: string;

  @IsNotEmpty()
  @IsUUID()
  receiverWalletId: string;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 4 })
  @IsPositive()
  amount: number;

  @IsNotEmpty()
  @IsString()
  currency: string;
}

export class DepositFundsDto {
  @IsNotEmpty()
  @IsUUID()
  walletId: string;

  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 4 })
  @IsPositive()
  amount: number;
}
