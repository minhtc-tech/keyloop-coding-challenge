import { ApiProperty } from '@nestjs/swagger';

export class LeadSummaryDto {
  @ApiProperty({ example: '11111111-1111-4111-8111-111111111101', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Emma Thompson' })
  customerName!: string;

  @ApiProperty({ example: 'emma.thompson@example.com' })
  customerEmail!: string;

  @ApiProperty({ example: '+44 7700 900123' })
  customerPhone!: string;

  @ApiProperty({ example: '2026 Volvo XC60 Recharge' })
  vehicleInterest!: string;

  @ApiProperty({
    example: 'Interested in booking a weekend test drive and monthly PCP finance quotes.',
  })
  message!: string;

  @ApiProperty({ example: '2026-11-26T09:15:00.000Z' })
  createdAt!: Date;
}
