import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FamilyStatus } from '@prisma/client';
import { IsEnum, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateFamilyDto {
  @ApiProperty({ example: 'PM-104' })
  @IsString()
  @MinLength(2)
  @MaxLength(32)
  familyCode!: string;

  @ApiProperty({ example: 'Al-Ameen Villa' })
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  houseName!: string;

  @ApiPropertyOptional({ example: 'അൽ-അമീൻ വില്ല' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  houseNameMl?: string;

  @ApiProperty({ example: 'Ward 3 · School Road' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  wardName!: string;

  @ApiProperty({ example: 'Near LP School, Puthanpally PO, 676109' })
  @IsString()
  @MinLength(4)
  @MaxLength(300)
  addressLine!: string;

  @ApiPropertyOptional({ example: 'APL' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  rationCategory?: string;

  @ApiProperty({ example: 250 })
  @IsNumber()
  @Min(0)
  monthlyVari!: number;

  @ApiPropertyOptional({ enum: FamilyStatus, default: FamilyStatus.ACTIVE })
  @IsOptional()
  @IsEnum(FamilyStatus)
  status?: FamilyStatus;
}

export class UpdateFamilyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(32)
  familyCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  houseName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(160)
  houseNameMl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  wardName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(300)
  addressLine?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(40)
  rationCategory?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  monthlyVari?: number;

  @ApiPropertyOptional({ enum: FamilyStatus })
  @IsOptional()
  @IsEnum(FamilyStatus)
  status?: FamilyStatus;
}
