import {Module} from '@nestjs/common'
import {UsersController} from './user.controller'
import {UsersService} from './user.service'
import {PrismaModule} from '../../core/prisma/prisma.module'

@Module({
	imports: [PrismaModule],
	controllers: [UsersController],
	providers: [UsersService],
})
export class UsersModule {}
