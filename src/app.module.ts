import {Module} from '@nestjs/common'
import {UsersModule} from './modules/user/user.module'
import {PrismaModule} from './core/prisma/prisma.module'
import {ConfigModule} from '@nestjs/config'
import {AuthModule} from './modules/auth/auth.module'
import {JwtModule} from '@nestjs/jwt'
import {APP_GUARD} from '@nestjs/core'
import {JwtAuthGuard} from './common/guards/jwt.guard'

@Module({
	imports: [
		ConfigModule.forRoot({isGlobal: true}),
		JwtModule.register({
			global: true,
			secret: process.env.JWT_ACCESS_SECRET || 'ACCESS',
		}),
		UsersModule,
		PrismaModule,
		AuthModule,
	],
	providers: [
		{
			provide: APP_GUARD,
			useClass: JwtAuthGuard,
		},
	],
})
export class AppModule {}
