import { IsArray, IsDate, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

enum ExistFieldEnum {
  TRUE = 'true',
  FALSE = 'false'
}

export class BaseIndexQueryDto {
  @ApiPropertyOptional()
  @IsArray()
  @IsNumber({}, {each: true})
  @Transform(({ value }) => {
    if (!Array.isArray(value)) {
      return [Number(value)]
    }

    return value.map((item) => Number(item))
  })
  @IsOptional()
  id?: number[];

  @ApiPropertyOptional()
  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  createdAtGte?: Date;

  @ApiPropertyOptional()
  @IsDate()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  createdAtLt?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(ExistFieldEnum)
  deletedAt?: ExistFieldEnum;

  @ApiPropertyOptional()
  @IsNumber()
  @Transform(({ value }) => {
    return Number(value);
  })
  @IsOptional()
  perPage?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Transform(({ value }) => {
    return Number(value);
  })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sortKey?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @Transform(({ value }) => {
    return Number(value);
  })
  @IsOptional()
  sortValue?: number;
}
