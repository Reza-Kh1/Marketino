import { IsString, IsOptional, IsBoolean, IsObject, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ToBoolean } from '@/store/dto/store.dto';
import { DefaultQueryDto } from '@/common/dtos/defualt.query.dto';

// ─── ایجاد یک تنظیم ───
export class CreateSiteSettingDto {
  @ApiProperty({ example: 'contact.phone', description: 'کلید یکتا' })
  @IsString()
  @IsNotEmpty()
  key!: string;

  @ApiPropertyOptional({ example: 'general', description: 'گروه تنظیمات' })
  @IsOptional()
  @IsString()
  group?: string = 'general';

  @ApiProperty({
    description: 'مقدار (رشته، عدد، بولی، آرایه یا آبجکت)',
    example: '021-12345678',
  })
  @IsNotEmpty()
  value!: any; // Prisma Json

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  isPublic?: boolean;
}

// ─── ویرایش (همه فیلدها اختیاری) ───
export class UpdateSiteSettingDto extends PartialType(CreateSiteSettingDto) { }

export class GetAllGroupAdminDto {
  @ApiPropertyOptional({ example: false, description: 'جزئیات', required: false })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  detail?: boolean;

  @ApiPropertyOptional({ example: 'general', description: 'گروه تنظیمات', required: false })
  @IsOptional()
  @IsString()
  group?: string;
}