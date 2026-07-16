import {PrismaClient, Role} from '@prisma/client'
import {PrismaPg} from '@prisma/adapter-pg'
import * as bcrypt from 'bcrypt'

const adapter = new PrismaPg({
	connectionString: process.env.DATABASE_URL,
})

const prisma = new PrismaClient({adapter})

async function main() {
	const email = process.env.ADMIN_EMAIL || 'afonin006@gmail.com'
	const password = process.env.ADMIN_PASSWORD || '123456'

	const candidate = await prisma.user.findUnique({
		where: {email},
	})

	if (candidate) {
		console.log('Админ уже существует')
		return
	}

	const hashPassword = await bcrypt.hash(password, 5)

	await prisma.user.create({
		data: {
			email,
			password: hashPassword,
			role: Role.ADMIN,
		},
	})

	console.log('Админ создан:', email)
}

main()
	.catch(console.error)
	.finally(() => prisma.$disconnect())
