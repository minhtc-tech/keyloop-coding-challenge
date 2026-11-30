import { Body, Controller, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ActivitiesService } from './activities.service';
import { ActivityResponseDto } from './dto/activity-response.dto';
import { CreateActivityDto } from './dto/create-activity.dto';

@ApiTags('Activities')
@Controller('api/v1/leads/:id/activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Log a new follow-up activity for a sales lead' })
  @ApiParam({
    name: 'id',
    description: 'UUID of the sales lead',
    example: '11111111-1111-4111-8111-111111111101',
  })
  @ApiCreatedResponse({
    description: 'Follow-up activity created and persisted',
    type: ActivityResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid UUID or validation error in request body',
  })
  @ApiNotFoundResponse({ description: 'Sales lead not found' })
  async create(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() createActivityDto: CreateActivityDto,
  ): Promise<ActivityResponseDto> {
    return this.activitiesService.createForLead(id, createActivityDto);
  }
}
