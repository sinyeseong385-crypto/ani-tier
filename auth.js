import CredentialsProvider from 'next-auth/providers/credentials'
import prisma from './prisma'
import bcrypt from 'bcrypt'

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'EmailPassword',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const user = await prisma.user.findUnique({ where: { email: credentials.email } })
        if (!user) return null
        const ok = await bcrypt.compare(credentials.password, user.password)
        if (!ok) return null
        await prisma.user.update({ where: { email: credentials.email }, data: { lastLogin: new Date() } })
        return { id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.isAdmin = user.isAdmin
      return token
    },
    async session({ session, token }) {
      session.user.isAdmin = token.isAdmin ?? false
      return session
    }
  },
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/auth/signin'
  }
}
