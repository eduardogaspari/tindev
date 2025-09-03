import { NextFunction, Request, Response } from 'express'
import { prisma } from '../lib/prismadb'
import { GENDER } from '@prisma/client'

class AppError extends Error {
  statusCode: number

  constructor(message: string, statusCode: number) {
    super(message)
    this.statusCode = statusCode
  }
}

class UserController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await req.body

      if (!data || !data?.clerkId) {
        res.status(400).json('Bad request')

        return
      }

      const existingUser = await prisma.user.findUnique({
        where: {
          clerkId: data.clerkId,
        },
      })

      if (existingUser) {
        res.status(200).json({ user: existingUser })

        return
      }

      const user = await prisma.user.create({
        data: {
          clerkId: data.clerkId,
          name: data?.name ?? '',
          image: data.image,
        },
      })

      res.status(201).json({ user })
    } catch (error) {
      console.log(error)
      next(error)
    }
  }

  async completeRegistering(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await req.body

      console.log(req.body)

      if (!data) {
        res.status(400).json('Bad request')
        return
      }

      const updatedUser = await prisma.user.update({
        where: {
          id: data.userId,
        },
        data: {
          name: data.name,
          bio: data.bio,
          gender: data.gender === 'deusa' ? GENDER.FEMALE : GENDER.MALE,
          location: {
            connectOrCreate: {
              where: {
                userId: data.userId,
              },
              create: {
                latitude: Number(data.lat),
                longitude: Number(data.lng),
                address: data.address,
              },
            },
          },
        },
      })

      res.status(200).json({ user: updatedUser })
    } catch (error) {
      console.log(error)
      next(error)
    }
  }

  async index(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await prisma.user.findMany({
        where: {
          bio: {
            not: null,
          },
        },
      })

      res.status(200).json(users)
    } catch (error) {
      console.log(error)
      next(error)
    }
  }

  async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.params.userId

      console.log(userId)

      if (!userId) {
        res.status(400).json('Bad request')
        return
      }

      const user = await prisma.user.findUnique({
        where: {
          clerkId: userId,
        },
      })

      console.log(user)

      if (!user) {
        res.status(404).json('User not found')

        throw new AppError('User not found', 404)
      }

      res.status(200).json({ user })
    } catch (error) {
      console.log(error)
      next(error)
    }
  }
}

export { UserController }
