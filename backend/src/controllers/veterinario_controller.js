
import { sendMailToRegister, sendMailToRecoveryPassword } from "../helpers/sendMail.js"
import Veterinario from "../models/Veterinario.js"

const registro = async (req, res) => {
    try {
        const { email, password } = req.body

        // Validar campos vacíos
        if (Object.values(req.body).includes("")) {
            return res.status(400).json({
                msg: "Lo sentimos, debes llenar todos los campos"
            })
        }

        // Verificar si el correo ya existe
        const verificarEmailBDD = await Veterinario.findOne({ email })

        if (verificarEmailBDD) {
            return res.status(400).json({
                msg: "Lo sentimos, el email ya se encuentra registrado"
            })
        }

        // Crear veterinario
        const nuevoVeterinario = new Veterinario(req.body)

        nuevoVeterinario.password = await nuevoVeterinario.encryptPassword(password)

        const token = nuevoVeterinario.createToken()

        // Enviar correo de confirmación
        await sendMailToRegister(email, token)

        // Guardar veterinario
        await nuevoVeterinario.save()

        return res.status(201).json({
            msg: "Registro exitoso"
        })

    } catch (error) {
        return res.status(500).json({
            msg: `Error en el servidor - ${error.message}`
        })
    }
}


const confirmarMail = async (req, res) => {
    try {
        const { token } = req.params

        const veterinarioBDD = await Veterinario.findOne({ token })

        if (!veterinarioBDD) {
            return res.status(400).json({
                msg: "Token inválido o cuenta ya confirmada"
            })
        }

        veterinarioBDD.token = null
        veterinarioBDD.confirmEmail = true

        await veterinarioBDD.save()

        return res.status(200).json({
            msg: "Cuenta confirmada correctamente"
        })

    } catch (error) {
        console.log(error)

        return res.status(500).json({
            msg: "Error al confirmar la cuenta"
        })
    }
}

const recuperarPassword = async (req, res) => {
    try {
        const email = req.body?.email

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                msg: "Debes ingresar un correo electrónico"
            })
        }

        const veterinarioBDD = await Veterinario.findOne({ email: email.trim() })

        if (!veterinarioBDD) {
            return res.status(404).json({
                msg: "El usuario no se encuentra registrado"
            })
        }

        const token = veterinarioBDD.createToken()
        await veterinarioBDD.save()
        await sendMailToRecoveryPassword(veterinarioBDD.email, token)

        return res.status(200).json({
            msg: "Correo de recuperación enviado"
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            msg: "Error al solicitar la recuperación de contraseña"
        })
    }
}

const comprobarTokenPassword = async (req, res) => {
    try {
        const { token } = req.query

        if (typeof token !== "string" || !token.trim()) {
            return res.status(400).json({
                msg: "Debes proporcionar un token"
            })
        }

        const veterinarioBDD = await Veterinario.findOne({ token: token.trim() })

        if (!veterinarioBDD) {
            return res.status(400).json({
                msg: "Token inválido"
            })
        }

        return res.status(200).json({
            msg: "Token válido"
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            msg: "Error al comprobar el token"
        })
    }
}

const crearNuevoPassword = async (req, res) => {
    try {
        const { token } = req.params
        const { password, confirmPassword } = req.body ?? {}

        if (typeof password !== "string" || !password.trim()) {
            return res.status(400).json({
                msg: "Debes ingresar una nueva contraseña"
            })
        }

        if (confirmPassword !== undefined && password !== confirmPassword) {
            return res.status(400).json({
                msg: "Las contraseñas no coinciden"
            })
        }

        const veterinarioBDD = await Veterinario.findOne({ token })

        if (!veterinarioBDD) {
            return res.status(400).json({
                msg: "Token inválido"
            })
        }

        veterinarioBDD.password = await veterinarioBDD.encryptPassword(password)
        veterinarioBDD.token = null
        await veterinarioBDD.save()

        return res.status(200).json({
            msg: "Contraseña actualizada correctamente"
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            msg: "Error al actualizar la contraseña"
        })
    }
}

// Exportación nombrada
export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword
}
