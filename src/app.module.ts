import {Module} from '@nestjs/common'
import {UserModule} from './modules/user/user.module'

@Module({
	providers: [UserModule],
})
export class AppModule {}
