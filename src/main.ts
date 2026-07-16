import {NestFactory} from '@nestjs/core'
import cookieParser from 'cookie-parser'
import {JwtAuthGuard} from './common/guards/jwt.guard'
import {Reflector} from '@nestjs/core'
import {AppModule} from './app.module'

async function bootstrap() {
	const app = await NestFactory.create(AppModule, {
		cors: {origin: true, credentials: true},
	})
	const reflector = app.get(Reflector)

	app.use(cookieParser())
	app.setGlobalPrefix('api')

	app.useGlobalGuards(new JwtAuthGuard(reflector))

	await app.listen(3000)
}
bootstrap()
