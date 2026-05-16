import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  const email = 'sinyeseong385@gmail.com'
  const rawPassword = '1234qwer!@1^'
  const password = await bcrypt.hash(rawPassword, 10)

  await prisma.user.upsert({
    where: { email },
    update: { password, isAdmin: true, name: 'Admin' },
    create: { email, password, isAdmin: true, name: 'Admin' }
  })

  console.log('Seeded admin:', email)

  // 기본 티어 시드
  const defaultTiers = ['GOD','GOAT','1','1.5','2','3','4','5','6','JOAT']
  for (let i=0;i<defaultTiers.length;i++) {
    const name = defaultTiers[i]
    await prisma.tier.upsert({
      where: { name },
      update: { position: i },
      create: { name, position: i }
    })
  }
  console.log('Seeded default tiers')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
