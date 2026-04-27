import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { MessageService } from '../../modules/messages/services/message.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserGuard } from '../../guards/user.guard';
import { CreateMessageDto } from '../../requests/message/create-message.dto';
import { I18n, I18nContext } from 'nestjs-i18n';
import { UserService } from '../../modules/user/services/user.service';
import UserNotFoundException from '../../modules/user/exceptions/user-not-found.exception';

@ApiTags('Message')
@Controller('message')
@UseGuards(UserGuard)
export class MessageController {
  constructor(
    private readonly messageService: MessageService,
    private readonly userService: UserService,
  ) {}

  @ApiOperation({ summary: 'Create message' })
  @ApiResponse({ status: 200, description: 'Successfully created' })
  @Post('')
  async create(
    @Req() req,
    @Body() inputs: CreateMessageDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const message = await this.messageService.create({
      ...inputs,
      userId: req.user.id,
    });

    return {
      message: i18n.t('message.created.success'),
      data: message,
    };
  }

  @ApiOperation({ summary: 'List user messages' })
  @ApiResponse({ status: 200, description: 'Message list' })
  @Get('')
  async index(@Req() req, @I18n() i18n: I18nContext): Promise<object> {
    const user = await this.userService.findById(req.user.id);
    if (!user) {
      throw new UserNotFoundException();
    }

    const result = await this.messageService.findByUserId(user.id);

    return {
      message: i18n.t('message.index.success'),
      data: result,
    };
  }

  @ApiOperation({ summary: 'Get message by ID' })
  @ApiResponse({ status: 200, description: 'Message details' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  @Get('/:id')
  async show(
    @Req() req,
    @Param('id') id: string,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const user = await this.userService.findById(req.user.id);
    if (!user) {
      throw new UserNotFoundException();
    }

    const message = await this.messageService.findByIdAndUserId(
      Number(id),
      user.id,
    );
    if (!message) {
      throw new Error('Message not found');
    }

    return {
      message: i18n.t('message.show.success'),
      data: message,
    };
  }

  @ApiOperation({ summary: 'Delete message by ID' })
  @ApiResponse({ status: 200, description: 'Message deleted successfully' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  @Delete('/:id')
  async delete(
    @Req() req,
    @Param('id') id: string,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const user = await this.userService.findById(req.user.id);
    if (!user) {
      throw new UserNotFoundException();
    }

    const message = await this.messageService.findByIdAndUserId(
      Number(id),
      user.id,
    );
    if (!message) {
      throw new Error('Message not found');
    }

    return {
      message: i18n.t('message.delete.success'),
    };
  }
}
