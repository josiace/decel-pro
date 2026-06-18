import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const forgotPasswordSchema = z.object({
  email: z.string().email('Email invalide'),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Validate input
    const validatedData = forgotPasswordSchema.parse(body)
    const { email } = validatedData

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
    })

    // Always return success to prevent email enumeration
    // In production, you would send an actual email with a reset token
    if (user) {
      // TODO: Implement actual email sending with reset token
      // For now, we'll just log it
      console.log(`Password reset requested for: ${email}`)
    }

    return NextResponse.json(
      { 
        success: true,
        message: 'Si un compte existe avec cet email, vous recevrez un lien de réinitialisation'
      },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Erreur lors de la demande de réinitialisation:', error)
    return NextResponse.json(
      { error: 'Erreur serveur lors de la demande de réinitialisation' },
      { status: 500 }
    )
  }
}
