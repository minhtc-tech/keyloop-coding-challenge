import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateActivityDto {
  @ApiProperty({
    description: 'Summary of the follow-up action taken for the lead',
    example: 'Called customer',
    maxLength: 1000,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'description must not be empty' })
  @MaxLength(1000)
  description!: string;
}
