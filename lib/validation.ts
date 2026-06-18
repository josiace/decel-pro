import { z } from 'zod'
import { NextResponse } from 'next/server'

// Schémas de validation communs
export const commonSchemas = {
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  username: z.string().min(3, 'Le nom d\'utilisateur doit contenir au moins 3 caractères'),
  id: z.string().cuid('ID invalide'),
}

// Fonction helper pour valider et gérer les erreurs
export async function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): Promise<{ success: true; data: T } | { success: false; error: NextResponse }> {
  try {
    const validatedData = schema.parse(data)
    return { success: true, data: validatedData }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: NextResponse.json(
          { error: error.errors[0].message },
          { status: 400 }
        ),
      }
    }
    return {
      success: false,
      error: NextResponse.json(
        { error: 'Erreur de validation' },
        { status: 400 }
      ),
    }
  }
}

// Schémas spécifiques pour chaque route
export const schemas = {
  register: z.object({
    email: commonSchemas.email,
    password: commonSchemas.password,
    name: commonSchemas.name.optional(),
    username: commonSchemas.username.optional(),
  }),

  forgotPassword: z.object({
    email: commonSchemas.email,
  }),

  examSubmit: z.object({
    answers: z.array(z.object({
      questionId: commonSchemas.id,
      selectedOptions: z.array(commonSchemas.id),
    })),
    timeSpent: z.number().optional(),
  }),

  gamificationXP: z.object({
    amount: z.number().min(0, 'Le montant doit être positif'),
    type: z.string(),
    description: z.string().optional(),
    metadata: z.any().optional(),
  }),

  courseEnroll: z.object({
    courseId: commonSchemas.id,
  }),
}
