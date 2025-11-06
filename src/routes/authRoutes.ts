import { Router } from "express";
import { body } from 'express-validator'
import { AuthController } from "../controllers/AuthController";
import { handleInputErrores } from "../middleware/validation";

const router = Router()

/** Crear Cuenta */
router.post('/create-account',
    body('name')
    .trim()
    .notEmpty().withMessage('El nombre no puede ir vacío')
    .isLength({ min: 3 }).withMessage('El nombre debe tener al menos 3 caracteres'),

    body('email')
        .trim()
        .normalizeEmail()
        .isEmail().withMessage('El email no es válido'),

    body('password')
        .trim()
        .isLength({ min: 8 }).withMessage('El password es muy corto, mínimo 8 caracteres')
        .bail()
        .matches(/[A-Z]/).withMessage('El password debe contener al menos una letra mayúscula')
        .matches(/\d/).withMessage('El password debe contener al menos un número')
        .matches(/[@$!%*?&._-]/).withMessage('El password debe contener al menos un carácter especial'),

    body('password_confirmation')
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Los password no son iguales');
            }
            return true;
        }),
    handleInputErrores,
    AuthController.createAccount
)

router.post('/confirm-account',
    body('token')
        .notEmpty().withMessage('El token no puede ir vacio'),
    handleInputErrores,
    AuthController.confirmAccount
)

router.post('/login',
    body('email')
        .trim()
        .normalizeEmail()
        .isEmail().withMessage('El email no es válido'),
    body('password')
        .notEmpty().withMessage('El password no puede ir vacio'),
    handleInputErrores,
    AuthController.login
)

export default router