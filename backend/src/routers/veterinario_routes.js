import { Router } from 'express'

import {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword
} from '../controllers/veterinario_controller.js'

const router = Router()

router.post('/registro', registro)
router.get('/confirmar/:token', confirmarMail)

router.post('/recuperar-password', recuperarPassword)

router.get('/recuperar-password', comprobarTokenPassword)

router.post('/nuevo-password/:token', crearNuevoPassword)

export default router