import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class StartPaymentDto {
  @ApiProperty({ enum: ['zarinpal', 'wallet'] })
  @IsIn(['zarinpal', 'wallet'])
  method!: 'zarinpal' | 'wallet';
}
