import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'

// Multiple admins support ke liye
// Production mein JSON file ya DB se lo
const ADMIN_USERS = [
  {
    id: '1',
    name: 'Admin',
    email: process.env.ADMIN_EMAIL!,
    // bcryptjs se hash kiya hua password store karo
    // Hash generate karne ka tarika Step 2.2 mein hai
    passwordHash: process.env.ADMIN_PASSWORD_HASH!,
    role: 'admin',
  },
]

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const { email, password } = credentials as {
          email: string
          password: string
        }

        if (!email || !password) return null

        // User dhundo
        const user = ADMIN_USERS.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        )
        if (!user) return null

        // Password verify karo (bcrypt)
        const isValid = await bcrypt.compare(password, user.passwordHash)
        if (!isValid) return null

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      },
    }),
  ],

  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 8, // 8 hours
  },

  callbacks: {
    async jwt({ token, user }) {
      // Login pe user info token mein add karo
      if (user) {
        token.role = (user as any).role
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      // Session mein role available karo
      if (session.user) {
        (session.user as any).role = token.role
        (session.user as any).id = token.id
      }
      return session
    },
  },

  pages: {
    signIn: '/admin/login',    // Custom login page
    error: '/admin/login',     // Error bhi login page pe
  },
})