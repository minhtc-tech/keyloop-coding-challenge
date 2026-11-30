import { ApiProperty } from '@nestjs/swagger';
import { ActivityResponseDto } from '../../activities/dto/activity-response.dto';
import { LeadSummaryDto } from './lead-summary.dto';

export class LeadDetailDto extends LeadSummaryDto {
  @ApiProperty({
    type: [ActivityResponseDto],
    description: 'Chronological follow-up activity log (oldest to newest)',
  })
  activities!: ActivityResponseDto[];
}
