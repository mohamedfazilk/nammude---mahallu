import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateServiceRequestDto {
  @ApiProperty({ example: 'Marriage Certificate' })
  @IsString()
  @IsIn([
    'Marriage Certificate',
    'Mahallu Membership Letter',
    'Welfare Assistance',
    'Death / Burial Assistance',
    'Madrasa Verification',
    'General Request',
  ])
  category!: string;

  @ApiProperty({ example: 'Request for Nikah NOC letter' })
  @IsString()
  @MinLength(4)
  @MaxLength(160)
  subject!: string;

  @ApiProperty({
    example: 'Need Mahallu endorsement letter for daughter marriage scheduled next month.',
  })
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description!: string;
}
