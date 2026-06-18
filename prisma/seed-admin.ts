import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Remplacez ceci par l'email de l'utilisateur que vous voulez rendre admin
  const userEmail = 'votre-email@example.com'

  const user = await prisma.user.findUnique({
    where: { email: userEmail },
  })

  if (!user) {
    console.log('Utilisateur non trouvé')
    return
  }

  await prisma.user.update({
    where: { email: userEmail },
    data: { role: 'ADMIN' },
  })

  console.log(`Utilisateur ${userEmail} est maintenant ADMIN`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
