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

	private clearRefreshTokenCookie(res: Response) {
		res.clearCookie('refreshToken', {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'strict',
		})
	}

	@Public()
	@Post('register')
	async register(@Body() dto: AuthDto, @Res({passthrough: true}) res: Response) {
		const {tokens, user} = await this.authService.register(dto)
		this.setRefreshTokenCookie(res, tokens.refreshToken)
		return {accessToken: tokens.accessToken, user}
	}

	@Public()
	@Post('login')
	@HttpCode(HttpStatus.OK)
	async login(@Body() dto: AuthDto, @Res({passthrough: true}) res: Response) {
		const {tokens, user} = await this.authService.login(dto)
		this.setRefreshTokenCookie(res, tokens.refreshToken)
		return {accessToken: tokens.accessToken, user}
	}

	@Public()
	@Post('refresh')
	@HttpCode(HttpStatus.OK)
	async refresh(@Req() req: Request, @Res({passthrough: true}) res: Response) {
		const token = req.cookies?.refreshToken

		try {
			const tokens = await this.authService.refresh(token)
			this.setRefreshTokenCookie(res, tokens.refreshToken)
			return {accessToken: tokens.accessToken}
		} catch (e) {
			this.clearRefreshTokenCookie(res)
			throw e
		}
	}

	@Post('logout')
	@HttpCode(HttpStatus.OK)
	async logout(@Req() req: Request, @Res({passthrough: true}) res: Response) {
		const userId = (req as any).user?.id

		if (userId) {
			await this.authService.logout(userId)
		}

		this.clearRefreshTokenCookie(res)
		return {message: 'Успешный выход'}
	}
}
