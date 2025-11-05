import type {Request, Response} from 'express'

import User from '../models/User'
import { hashPassword } from '../utils/auth'
import Token from '../models/Token'
import { generateToken } from '../utils/token'
import { transporter } from '../config/nodemailer'

export class AuthController {

    static createAccount = async (req: Request, res: Response) => {
        try {
            const { password, email } = req.body

            //Usuario ya registrado
            const userExists = await User.findOne({email})
            if(userExists) {
                const error = new Error('El usuario ya esta registrado')
                return res.status(409).json({error: error.message})
            }

            // crear usuario
            const user = new User(req.body)

            // HASH PASSWORD
            user.password = await hashPassword(password)

            //Generar token
            const token = new Token()
            token.token = generateToken()
            token.user = user.id

            // Enviar Email
            await transporter.sendMail({
                from: 'Uptask <admin@uptask.com>',
                to: user.email,
                subject: 'Uptask - Confirma tu cuenta',
                text: 'Uptask - Confirma tu cuenta',
                html: `<p>Probando email</p>`
            })

            await Promise.allSettled([user.save(), token.save()])
            res.send('desde /api/auth cuenta creada')
        } catch (error) {
            res.status(500).json({error: 'Hubo un error'})
        }

    }
}