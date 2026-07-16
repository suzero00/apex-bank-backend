import {Module} from '@nestjs/common'
import {UsersModule} from './modules/user/user.module'
import {PrismaModule} from './core/prisma/prisma.module'
import {ConfigModule} from '@nestjs/config'
import {AuthModule} from './modules/auth/auth.module'

@Module({
	imports: [ConfigModule.forRoot({isGlobal: true}), UsersModule, PrismaModule, AuthModule],
})
export class AppModule {}
