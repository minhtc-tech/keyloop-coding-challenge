import { ApiProperty } from '@nestjs/swagger';

export class ActivityResponseDto {
  @ApiProperty({ example: '22222222-2222-4222-8222-222222222101', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '11111111-1111-4111-8111-111111111101', format: 'uuid' })
  leadId!: string;

  @ApiProperty({ example: 'Called customer and scheduled a test drive for Saturday at 10:00.' })
  description!: string;

  @ApiProperty({ example: '2026-11-26T10:05:00.000Z' })
  createdAt!: Date;
}
