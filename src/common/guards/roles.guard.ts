import {CanActivate, ExecutionContext, Injectable, ForbiddenException} from '@nestjs/common'
import {Reflector} from '@nestjs/core'
import {ROLES_KEY} from '../decorators/roles.decorator'
import {Role} from '@prisma/client'

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [context.getHandler(), context.getClass()])

		// если роли не указаны — доступ разрешён
		if (!requiredRoles || requiredRoles.length === 0) return true

		const request = context.switchToHttp().getRequest()
		const user = request.user

		if (!user) {
			throw new ForbiddenException('Пользователь не найден')
		}

		if (!requiredRoles.includes(user.role)) {
			throw new ForbiddenException(`Доступ запрещён. Требуется роль: ${requiredRoles.join(', ')}`)
		}

		return true
	}
}
