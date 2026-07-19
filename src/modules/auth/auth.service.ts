import {PrismaService} from '../../core/prisma/prisma.service'
import bcrypt from 'bcrypt'
import {AuthDto} from './dto/auth.dto'
import {Injectable, UnauthorizedException, ConflictException} from '@nestjs/common'
import {Role} from '@prisma/client'
import {JwtService} from '@nestjs/jwt'
import {Public} from '../../common/decorators/public.decorator'

@Injectable()
export class AuthService {
	constructor(
		private prisma: PrismaService,
		private jwtService: JwtService,
	) {}

	private sanitizeUser(user: any) {
		const {password, refreshToken, ...sanitized} = user
		return sanitized
	}

	async register(dto: AuthDto) {
		const account = await this.prisma.user.findUnique({
			where: {email: dto.email},
		})

		if (account) {
			throw new ConflictException({
				message: 'Пользователь уже существует',
				details: `Пользователь с email "${dto.email}" уже зарегистрирован`,
			})
		}

		const hashPassword = await bcrypt.hash(dto.password, 5)

		const user = await this.prisma.user.create({
			data: {
				email: dto.email,
				password: hashPassword,
				role: Role.USER,
			},
		})

		const tokens = await this.generateTokens(user)

		return {
			tokens,
			user: this.sanitizeUser(user),
		}
	}

	async login(dto: AuthDto) {
		const user = await this.prisma.user.findUnique({
			where: {email: dto.email},
		})

		if (!user) {
			throw new UnauthorizedException({
				message: 'Неверный email или пароль',
				details: `Неверный email или пароль`,
			})
		}

		const passEquals = await bcrypt.compare(dto.password, user.password)

		if (!passEquals) {
			throw new UnauthorizedException('Неверный email или пароль')
		}

		const tokens = await this.generateTokens(user)

		return {
			tokens,
			user: this.sanitizeUser(user),
		}
	}

	async refresh(refreshToken: string) {
		if (!refreshToken) {
			throw new UnauthorizedException('Токен обновления отсутствует')
		}
		let userData
		try {
			userData = this.jwtService.verify(refreshToken, {
				secret: process.env.JWT_REFRESH_SECRET || 'REFRESH',
			})
		} catch {
			throw new UnauthorizedException('Неверный или истёкший токен обновления')
		}

		const user = await this.prisma.user.findUnique({
			where: {id: userData.id},
		})

		if (!user || !user.refreshToken) {
			throw new UnauthorizedException('Доступ запрещен')
		}

		const tokenMatches = await bcrypt.compare(refreshToken, user.refreshToken)
		if (!tokenMatches) {
			await this.prisma.user.update({
				where: {id: user.id},
				data: {refreshToken: null},
			})
			throw new UnauthorizedException('Токен обновления не совпадает')
		}

		return this.generateTokens(user)
	}

	async logout(userId: number) {
		await this.prisma.user.update({
			where: {id: userId},
			data: {refreshToken: null},
		})
	}

	async generateTokens(user: any) {
		const payload = {
			id: user.id,
			email: user.email,
			role: user.role,
		}

		const accessToken = this.jwtService.sign(payload, {
			secret: process.env.JWT_ACCESS_SECRET || 'ACCESS',
			expiresIn: '15m',
		})

		const refreshToken = this.jwtService.sign(payload, {
			secret: process.env.JWT_REFRESH_SECRET || 'REFRESH',
			expiresIn: '30d',
		})

		const hashRefresh = await bcrypt.hash(refreshToken, 5)

		await this.prisma.user.update({
			where: {id: user.id},
			data: {refreshToken: hashRefresh},
		})

		return {accessToken, refreshToken}
	}
}
