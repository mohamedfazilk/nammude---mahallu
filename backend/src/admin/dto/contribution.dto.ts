import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ContributionStatus, ContributionType } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateContributionDto {
  @ApiProperty()
  @IsUUID()
  familyId!: string;

  @ApiProperty({ example: 'Monthly Mahallu Vari – January 2027' })
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  title!: string;

  @ApiProperty({ enum: ContributionType })
  @IsEnum(ContributionType)
  type!: ContributionType;

  @ApiProperty({ example: 'Jan 2027' })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  periodLabel!: string;

  @ApiProperty({ example: 250 })
  @IsNumber()
  @Min(1)
  amount!: number;

  @ApiProperty()
  @IsDateString()
  dueDate!: string;
}

export class GenerateMonthlyContributionsDto {
  @ApiProperty({ example: 'Jan 2027' })
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  periodLabel!: string;

  @ApiProperty()
  @IsDateString()
  dueDate!: string;

  @ApiPropertyOptional({ example: 'Monthly Mahallu Vari – Jan 2027' })
  @IsOptional()
  @IsString()
  @MaxLength(180)
  title?: string;
}

export class UpdateContributionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(180)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional({ enum: ContributionStatus })
  @IsOptional()
  @IsEnum(ContributionStatus)
  status?: ContributionStatus;
}
