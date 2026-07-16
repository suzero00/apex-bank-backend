import {NestFactory} from '@nestjs/core'
import cookieParser from 'cookie-parser'

import {AppModule} from './app.module'

async function bootstrap() {
	const app = await NestFactory.create(AppModule, {
		cors: {origin: true, credentials: true},
	})

	app.use(cookieParser())
	app.setGlobalPrefix('api')

	await app.listen(3000)
}
bootstrap()
