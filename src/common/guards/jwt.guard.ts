import {CanActivate, ExecutionContext, Injectable, UnauthorizedException} from '@nestjs/common'
import * as jwt from 'jsonwebtoken'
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
	constructor(private reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()])

		if (isPublic) return true

		const request: Request = context.switchToHttp().getRequest()

		const authHeader = request.headers.authorization

		if (!authHeader) {
			throw new UnauthorizedException('Access token отсутствует')
		}

		const token = authHeader.split(' ')[1]

		if (!token) {
			throw new UnauthorizedException('Неверный формат токена')
		}

		try {
			const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'ACCESS') as JwtPayload

			request['user'] = decoded

			return true
		} catch (e) {
			throw new UnauthorizedException('Access token истёк или невалиден')
		}
	}
}
