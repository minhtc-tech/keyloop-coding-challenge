import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { LeadDetailDto } from './dto/lead-detail.dto';
import { LeadSummaryDto } from './dto/lead-summary.dto';
import { LeadsService } from './leads.service';

@ApiTags('Leads')
@Controller('api/v1/leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  @ApiOperation({ summary: 'List all incoming sales leads (newest first)' })
  @ApiOkResponse({
    description: 'Incoming sales leads ordered by created_at DESC',
    type: [LeadSummaryDto],
  })
  async findAll(): Promise<LeadSummaryDto[]> {
    return this.leadsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get full lead details with chronological follow-up activity log' })
  @ApiParam({
    name: 'id',
    description: 'UUID of the sales lead',
    example: '11111111-1111-4111-8111-111111111101',
  })
  @ApiOkResponse({
    description: 'Lead details and activities sorted oldest-to-newest',
    type: LeadDetailDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid lead UUID' })
  @ApiNotFoundResponse({ description: 'Sales lead not found' })
  async findOne(@Param('id', new ParseUUIDPipe()) id: string): Promise<LeadDetailDto> {
    return this.leadsService.findOne(id);
  }
}
