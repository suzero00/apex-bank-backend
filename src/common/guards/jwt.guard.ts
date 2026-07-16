import {CanActivate, ExecutionContext, Injectable, UnauthorizedException} from '@nestjs/common'
import {JwtService} from '@nestjs/jwt'
import {Request} from 'express'
import {Reflector} from '@nestjs/core'
import {IS_PUBLIC_KEY} from '../decorators/public.decorator'
import {Role} from '@prisma/client'

export interface JwtPayload {
	id: number
	email: string
	role: Role
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
	constructor(
		private reflector: Reflector,
		private jwtService: JwtService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()])

		if (isPublic) return true

		const request: Request = context.switchToHttp().getRequest()
		const token = this.extractTokenFromHeader(request)

		if (!token) {
			throw new UnauthorizedException('Access token отсутствует или невалиден')
		}

		try {
			const decoded = await this.jwtService.verifyAsync<JwtPayload>(token, {
				secret: process.env.JWT_ACCESS_SECRET || 'ACCESS',
			})

			request['user'] = decoded

			return true
		} catch (e) {
			throw new UnauthorizedException('Access token истёк или невалиден')
		}
	}

	private extractTokenFromHeader(request: Request): string | undefined {
		const [type, token] = request.headers.authorization?.split(' ') ?? []
		return type === 'Bearer' ? token : undefined
	}
}
