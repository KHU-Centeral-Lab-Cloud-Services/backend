import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNumber, IsString } from 'class-validator';

export class CreateServiceDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsIn([1, 2, 4, 8, 12, 16, 32, 64], {
    message: 'The ram should be one of the following values: 1, 2, 4, 8, 12, 16, 32, 64'
  })
  ram: number;

  @ApiProperty()
  @IsIn([1, 2, 4, 6, 8], {
    message: 'Cpu cores should be one of the following values: 1, 2, 4, 6, 8'
  })
  cpuCore: number;

  @ApiProperty()
  @IsIn([50, 100, 150, 200, 300, 500, 1000], {
    message:
      'Storage must be one of the following values: 50, 100, 150, 200, 300, 500, 1000',
  })
  storage: number;

  @ApiProperty()
  @IsNumber()
  duration: number;

  @ApiProperty()
  @IsNumber()
  price: number;
}
