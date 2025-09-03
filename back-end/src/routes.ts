import { Router } from 'express'

import { UserController } from './controllers/UserController'

const router = Router()

const userController = new UserController()

router.post('/user', userController.create)
router.get('/user', userController.index)
router.post('/complete-profile', userController.completeRegistering)
router.get('/user/:userId', userController.getUserById)

export { router }
