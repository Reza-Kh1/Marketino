import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { StoreService } from './store.service';
import { AnswerStoreReviewDto, CreateStoreDto, CreateStoreReviewDto, SearchAdminStore, SearchAdminStoreReview, SearchUserStore, UpdateStoreDto, UpdateStoreStatusDto } from './dto/store.dto';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { DefaultQueryDto } from '@/common/dtos/defualt.query.dto';
import { AuthUser } from '@/auth/auth-user';
import { RolesGuard } from '@/auth/guards/roles.guard';

@ApiTags('Stores')
@Controller('stores')
export class StoreController {
  constructor(private readonly storeService: StoreService) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create store', description: 'Create a seller store. New stores are created as pending and inactive.' })
  @ApiBody({ type: CreateStoreDto })
  @ApiResponse({ status: 201, description: 'Store created successfully.' })
  async createStore(@Body() dto: CreateStoreDto) {
    return this.storeService.createStore(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get stores', description: 'Search, filter and sort stores for users.' })
  @ApiResponse({ status: 200, description: 'Paginated list of stores.' })
  async getStoreUsers(@Query() query: SearchUserStore) {
    return this.storeService.getStoreUsers(query);
  }

  @Get('my-request/')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get My Request' })
  async getMyRequest(@CurrentUser('id') userId: string) {
    return this.storeService.getMyRequest(userId);
  }

  @Get('/admin')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'Get stores (admin)', description: 'Search, filter and sort stores for the admin panel.' })
  @ApiResponse({ status: 200, description: 'Paginated list of stores.' })
  async getStoreAdmin(@Query() query: SearchAdminStore) {
    return this.storeService.getStoreAdmin(query);
  }

  @Get('reviews/:storeId')
  @ApiOperation({ summary: 'Get store review' })
  @ApiParam({ name: 'storeId', description: 'Store ID' })
  async getStoreReview(@Param('storeId') storeId: string, @Query('page') page: string) {
    return this.storeService.getStoreReview(storeId, page);
  }

  @Get('reviews-admin/')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'Get Admin store review' })
  async getStoreReviewAdmin(@Query() query: SearchAdminStoreReview) {
    return this.storeService.getStoreReviewAdmin(query);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get store by slug' })
  @ApiParam({ name: 'slug', description: 'Store slug' })
  @ApiResponse({ status: 200, description: 'Store information.' })
  @ApiResponse({ status: 404, description: 'Store not found.' })
  @ApiQuery({ required: false, name: 'detail', type: Boolean })
  async getStore(@Param('slug') slug: string, @Query('notUser') notUser: boolean) {
    return this.storeService.getStore(slug, notUser);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin', 'seller')
  @ApiOperation({ summary: 'Update store', description: 'Update store information.' })
  @ApiParam({ name: 'id', description: 'Store ID' })
  @ApiBody({ type: UpdateStoreDto })
  async updateStore(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateStoreDto) {
    return this.storeService.updateStore(user, id, dto);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'Update store status' })
  @ApiParam({ name: 'id', description: 'Store ID' })
  @ApiBody({ type: UpdateStoreStatusDto })
  async updateStoreStatus(@Param('id') id: string, @Body() dto: UpdateStoreStatusDto) {
    return this.storeService.updateStoreStatus(id, dto);
  }

  @Post(':storeId/reviews')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create store review (حتی بدون خرید مجاز است؛ در صورت خرید verifiedPurchase + productName ست می‌شود)', })
  @ApiParam({ name: 'storeId', description: 'Store ID' })
  @ApiBody({ type: CreateStoreReviewDto })
  async createStoreReview(
    @CurrentUser('id') userId: string,
    @Param('storeId') storeId: string,
    @Body() dto: CreateStoreReviewDto,
  ) {
    return this.storeService.createStoreReview(userId, storeId, dto);
  }

  /**
   * Recalculate اجباری امتیاز فروشگاه از روی نظرات تاییدشده
   */
  @Post(':storeId/recalculate-rating')
  @UseGuards(JwtAuthGuard,RolesGuard)
  @ApiBearerAuth()
  @Roles('admin', 'superAdmin')
  @ApiOperation({
    summary:
      'محاسبه مجدد کامل امتیاز فروشگاه از روی نظرات تاییدشده (برای مواقع out-of-sync)',
  })
  @ApiParam({ name: 'storeId', description: 'Store ID' })
  async recalculateStoreRating(@Param('storeId') storeId: string) {
    return this.storeService.recalculateStoreRating(storeId);
  }

  @Put('reviews/:reviewId/approve')
  @UseGuards(JwtAuthGuard,RolesGuard)
  @ApiBearerAuth()
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'Approve store review' })
  @ApiParam({ name: 'reviewId', description: 'Store review ID' })
  async approveStoreReview(@Param('reviewId') reviewId: string) {
    return this.storeService.approveStoreReview(reviewId);
  }

  @Put('reviews/:reviewId/reject')
  @UseGuards(JwtAuthGuard,RolesGuard)
  @ApiBearerAuth()
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'Reject store review' })
  @ApiParam({ name: 'reviewId', description: 'Store review ID' })
  async rejectStoreReview(@Param('reviewId') reviewId: string) {
    return this.storeService.rejectStoreReview(reviewId);
  }

  @Put('reviews/:reviewId/answer')
  @UseGuards(JwtAuthGuard,RolesGuard)
  @ApiBearerAuth()
  @Roles('seller', 'admin', 'superAdmin')
  @ApiOperation({ summary: 'Answer store review', description: 'Answering a pending review also approves it.' })
  @ApiParam({ name: 'reviewId', description: 'Store review ID' })
  @ApiBody({ type: AnswerStoreReviewDto })
  async answerStoreReview(@Param('reviewId') reviewId: string, @Body() dto: AnswerStoreReviewDto) {
    return this.storeService.answerStoreReview(reviewId, dto.answerReview);
  }

  @Delete('reviews/:reviewId')
  @UseGuards(JwtAuthGuard,RolesGuard)
  @ApiBearerAuth()
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'Delete store review' })
  @ApiParam({ name: 'reviewId', description: 'Store review ID' })
  async deleteStoreReview(@Param('reviewId') reviewId: string) {
    return this.storeService.deleteStoreReview(reviewId);
  }

  @Patch('/:storeId')
  @UseGuards(JwtAuthGuard,RolesGuard)
  @ApiBearerAuth()
  @Roles('superAdmin')
  @ApiOperation({ summary: 'Rebuild store review' })
  @ApiParam({ name: 'storeId', description: 'Store review ID' })
  async RebuildStoreRating(@Param('storeId') storeId: string) {
    return this.storeService.rebuildStoreRating(storeId);
  }
}