import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateAnnouncementDto {
  @ApiProperty()
  @IsString()
  @MinLength(4)
  @MaxLength(180)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(180)
  titleMl?: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  @MaxLength(280)
  summary!: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  body!: string;

  @ApiProperty({ example: 'General' })
  @IsString()
  @MaxLength(60)
  category!: string;

  @ApiProperty({ default: true })
  @IsBoolean()
  isPublic!: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;
}
