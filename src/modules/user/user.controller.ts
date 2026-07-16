import {Body, Controller, Delete, Get, Param, Post, UseGuards} from '@nestjs/common'
import {UsersService} from './user.service'
import {CreateUserDto} from './dto/create-user.dto'
import {RolesGuard} from '../../common/guards/roles.guard'
import {Roles} from '../../common/decorators/roles.decorator'
import {Role} from '@prisma/client'

@UseGuards(RolesGuard)
@Controller('users')
export class UsersController {
	constructor(private usersService: UsersService) {}

	@Roles(Role.ADMIN)
	@Get()
	getAll() {
		return this.usersService.getAll()
	}

	@Roles(Role.ADMIN)
	@Post()
	create(@Body() dto: CreateUserDto) {
		return this.usersService.create(dto)
	}

	@Roles(Role.ADMIN)
	@Delete(':id')
	delete(@Param('id') id: string) {
		return this.usersService.delete(+id)
	}
}
