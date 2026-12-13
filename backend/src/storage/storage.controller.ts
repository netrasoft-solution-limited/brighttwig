import {
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  Logger,
  Module,
  NotFoundException,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { IsUUID } from 'class-validator'
import type { Response } from 'express'
import { memoryStorage } from 'multer'
import { AuthGuard, CurrentUser } from '../auth/guards'
import type { AuthUser } from '../auth/session.service'
import { ChildrenModule } from '../children/children.controller'
import { ChildrenService } from '../children/children.service'
import { RateLimiter } from '../common/rate-limit'
import { PrismaService } from '../prisma/prisma.service'
import { sniffImage } from './image-type'
import { StorageService } from './storage.service'

/** 5 MB a photo. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const uploadInterceptor = () => FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } })

class ChildIdParam {
  @IsUUID()
  childId!: string
}

@Controller()
@UseGuards(AuthGuard)
export class StorageController {
  private readonly logger = new Logger(StorageController.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly limiter: RateLimiter,
    private readonly children: ChildrenService,
  ) {}

  /** A child's photo: the signed-in parent uploads it for their own child. */
  @Post('children/:childId/avatar')
  @UseInterceptors(uploadInterceptor())
  async childAvatar(
    @Param() params: ChildIdParam,
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (user.role !== 'PARENT') throw new ForbiddenException('Only a parent account can set a child’s photo.')
    const child = await this.children.assertOwned(user.id, params.childId)

    const { url, provider, providerId } = await this.store(file, user.id, `child-${child.id}`)

    if (child.avatarProvider && child.avatarProviderId) {
      await this.storage.remove(child.avatarProvider, child.avatarProviderId)
    }
    await this.prisma.child.update({
      where: { id: child.id },
      data: { avatarUrl: url, avatarProvider: provider, avatarProviderId: providerId },
    })
    return { url }
  }

  /** A classroom's cover photo: the signed-in teacher uploads it for their own classroom. */
  @Post('classroom/cover')
  @UseInterceptors(uploadInterceptor())
  async classroomCover(@CurrentUser() user: AuthUser, @UploadedFile() file: Express.Multer.File | undefined) {
    if (user.role !== 'TEACHER' && user.role !== 'TUTOR') throw new ForbiddenException('Only a teacher account can set a classroom photo.')
    const classroom = await this.prisma.classroom.findUnique({ where: { teacherId: user.id } })
    if (!classroom) throw new NotFoundException('No classroom set up yet.')

    const { url, provider, providerId } = await this.store(file, user.id, `classroom-${classroom.id}`)

    if (classroom.coverPhotoProvider && classroom.coverPhotoProviderId) {
      await this.storage.remove(classroom.coverPhotoProvider, classroom.coverPhotoProviderId)
    }
    await this.prisma.classroom.update({
      where: { id: classroom.id },
      data: { coverPhotoUrl: url, coverPhotoProvider: provider, coverPhotoProviderId: providerId },
    })
    return { url }
  }

  private async store(file: Express.Multer.File | undefined, userId: string, title: string) {
    if (!file?.buffer?.length) throw new BadRequestException('Choose a photo to upload.')
    const type = sniffImage(file.buffer)
    if (!type) {
      this.logger.warn(`Upload refused for ${userId}: not JPG/PNG/WebP (browser said ${file.mimetype}, ${file.size} bytes)`)
      throw new BadRequestException({ code: 'NOT_AN_IMAGE', message: 'That file isn’t a JPG, PNG or WebP photo.' })
    }
    await this.limiter.hit(`upload:user:${userId}`, 30, 86_400, 'Too many photos uploaded today. Try again tomorrow.')
    const saved = await this.storage.putImage(file.buffer, type, `${title}-${Date.now()}`)
    return saved
  }
}

/** Serves locally stored files (development only; Publitio serves its own). */
@Controller('files')
export class LocalFilesController {
  constructor(private readonly storage: StorageService) {}

  @Get(':name')
  async file(@Param('name') name: string, @Res() res: Response) {
    const data = await this.storage.readLocal(name)
    if (!data) throw new NotFoundException('File not found')
    const ext = name.split('.').pop()
    res
      .type(ext === 'jpg' ? 'image/jpeg' : `image/${ext}`)
      .set('X-Content-Type-Options', 'nosniff')
      .set('Cache-Control', 'public, max-age=31536000, immutable')
      .send(data)
  }
}

@Module({
  imports: [ChildrenModule],
  controllers: [StorageController, LocalFilesController],
  providers: [StorageService, RateLimiter],
  exports: [StorageService],
})
export class StorageModule {}
