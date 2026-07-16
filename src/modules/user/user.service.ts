import {BadRequestException, Injectable, NotFoundException} from '@nestjs/common'
import {PrismaService} from '../../core/prisma/prisma.service'
import {CreateUserDto} from './dto/create-user.dto'

@Injectable()
export class UsersService {
	constructor(private prisma: PrismaService) {}

	async getAll() {
		try {
			const users = await this.prisma.user.findMany()

			const count = await this.prisma.user.count()

			return {
				count,
				data: users,
			}
		} catch (error) {
			console.error(error)
			throw new BadRequestException({
				message: 'Не удалось получить список пользователей',
				details: error.message || error,
			})
		}
	}

	async create(dto: CreateUserDto) {
		return this.prisma.user.create({data: {...dto}})
	}

	async delete(id: number) {
		try {
			return await this.prisma.user.delete({
				where: {id},
			})
		} catch (e) {
			throw new NotFoundException('Пользователь не найден')
		}
	}
}
