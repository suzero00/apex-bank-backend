import {Controller, Post, Body, Res, Req, HttpCode, HttpStatus} from '@nestjs/common'
import {Response, Request} from 'express'
import {AuthService} from './auth.service'
import {AuthDto} from './dto/auth.dto'
import {Public} from '../../common/decorators/public.decorator'

@Controller('auth')
export class AuthController {
	constructor(private authService: AuthService) {}

	private setRefreshTokenCookie(res: Response, token: string) {
		res.cookie('refreshToken', token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'strict',
			maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
		})
	}

	@Public()
	@Post('register')
	async register(@Body() dto: AuthDto, @Res({passthrough: true}) res: Response) {
		const tokens = await this.authService.register(dto)
		this.setRefreshTokenCookie(res, tokens.refreshToken)
		return {accessToken: tokens.accessToken}
	}

	@Public()
	@Post('login')
	@HttpCode(HttpStatus.OK)
	async login(@Body() dto: AuthDto, @Res({passthrough: true}) res: Response) {
		const tokens = await this.authService.login(dto)
		this.setRefreshTokenCookie(res, tokens.refreshToken)
		return {accessToken: tokens.accessToken}
	}

	@Public()
	@Post('refresh')
	@HttpCode(HttpStatus.OK)
	async refresh(@Req() req: Request, @Res({passthrough: true}) res: Response) {
		const token = req.cookies?.refreshToken
		const tokens = await this.authService.refresh(token)
		this.setRefreshTokenCookie(res, tokens.refreshToken)
		return {accessToken: tokens.accessToken}
	}
}
