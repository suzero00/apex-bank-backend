import {BadRequestException, Injectable, NotFoundException} from '@nestjs/common'
import {PrismaService} from '../../core/prisma/prisma.service'
import {CreateUserDto} from './dto/create-user.dto'

@Injectable()
export class UsersService {
	constructor(private prisma: PrismaService) {}

	async getAll() {
		const users = await this.prisma.user.findMany({
			select: {
				id: true,
				email: true,
				role: true,
				createdAt: true,
			},
		})

		const count = await this.prisma.user.count()

		return {
			count,
			data: users,
		}
	}

	async create(dto: CreateUserDto) {
		return this.prisma.user.create({
			data: {...dto},
			select: {
				id: true,
				email: true,
				role: true,
				createdAt: true,
			},
		})
	}

	async delete(id: number) {
		try {
			return await this.prisma.user.delete({
				where: {id},
				select: {
					id: true,
				},
			})
		} catch (e) {
			throw new NotFoundException('Пользователь не найден')
		}
	}
}
