import { IsEmail, IsEnum, IsNumberString, IsOptional, IsString, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DevicePlatformEnum } from '../../modules/auth/enum/device-platform.enum';
import { CustomerTypeEnum } from '../../modules/auth/enum/customer-type-enum';
import { externalCustomerTypeEnum } from '../../modules/auth/enum/customer-type-enum';



export class RegisterDto {
  @ApiProperty()
  @IsEnum(CustomerTypeEnum)
  customerType: CustomerTypeEnum;

  @ApiPropertyOptional()
  @IsEnum(externalCustomerTypeEnum)
  @IsOptional()
  @IsOptional()
  externalCustomerType?: externalCustomerTypeEnum;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  password: string;

  @ApiProperty({ description: 'National ID' })
  @IsNumberString()
  @Length(10, 10)
  nationalId: string;


  // Student fields
  @ApiPropertyOptional({ description: 'Student ID' })
  @IsString()
  @IsOptional()
  studentId?: string;

  @ApiPropertyOptional({ description: 'Student First Name' })
  @IsString()
  @IsOptional()
  studentFirstName?: string;

  @ApiPropertyOptional({ description: 'Student Last Name' })
  @IsString()
  @IsOptional()
  studentLastName?: string;


  // Professor fields
  @ApiPropertyOptional({ description: 'Professor ID' })
  @IsString()
  @IsOptional()
  professorId?: string;

  @ApiPropertyOptional({ description: 'Professor First Name' })
  @IsString()
  @IsOptional()
  professorFirstName?: string;

  @ApiPropertyOptional({ description: 'Professor Last Name' })
  @IsString()
  @IsOptional()
  professorLastName?: string;


  // Legal External fields
  @ApiPropertyOptional({ description: 'Legal External ID' })
  @IsString()
  @IsOptional()
  legalExternalId?: string;

  @ApiPropertyOptional({ description: 'Legal External Name' })
  @IsString()
  @IsOptional()
  legalExternalName?: string;

  @ApiPropertyOptional({description: 'Legal External Phone Number'})
  @IsString()
  @IsOptional()
  legalExternalPhoneNumber?: string;

  @ApiPropertyOptional({description: 'Legal External Person Name'})
  @IsString()
  @IsOptional()
  legalExternalPersonName?: string;

  // Real External fields
  @ApiPropertyOptional({ description: 'Real External First Name' })
  @IsString()
  @IsOptional()
  realExternalFirstName?: string;

  @ApiPropertyOptional({ description: 'Real External Last Name' })
  @IsString()
  @IsOptional()
  realExternalLastName?: string;

  @ApiPropertyOptional({ description: 'Real External Phone Number' })
  @IsString()
  @IsOptional()
  realExternalPhoneNumber?: string;

  @ApiPropertyOptional({ description: 'Real External Email' })
  @IsEmail()
  @IsOptional()
  realExternalEmail?: string;

  @ApiPropertyOptional({ description: 'Real External National ID' })
  @IsNumberString()
  @Length(10, 10)
  @IsOptional()
  realExternalNationalId?: string;
}
