import { DefaultQueryDto } from '@/common/dtos/defualt.query.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ReviewApproval } from '@prisma/client';
import { IsIn, IsOptional, IsUUID } from 'class-validator';

const STATUS = ['ALL', ...Object.values(ReviewApproval)] as const;

export class SearchQnaDto extends DefaultQueryDto {
  @ApiPropertyOptional({ description: 'شناسه محصول' })
  @IsOptional()
  @IsUUID()
  productId?: string;

  @ApiPropertyOptional({ description: 'فقط پاسخ‌های یک پرسش' })
  @IsOptional()
  @IsUUID()
  parentId?: string;

  @ApiPropertyOptional({ enum: STATUS })
  @IsOptional()
  @IsIn(STATUS)
  status?: ReviewApproval | 'ALL';

  @ApiPropertyOptional({ description: 'فقط پرسش‌های بدون پاسخ (برای پنل فروشنده)' })
  @IsOptional()
  @IsIn(['true', 'false'])
  unanswered?: string;
}
