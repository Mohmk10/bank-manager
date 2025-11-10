import { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/asyncHandler.middleware';

export class AuthController {
  public login = asyncHandler(async (req: Request, res: Response) => {
    const { identifiant, motDePasse } = req.body;

    // Simulation de connexion (identifiants en dur)
    if (identifiant === 'admin' && motDePasse === 'admin123') {
      res.status(200).json({
        success: true,
        data: {
          message: 'Connexion réussie',
          user: {
            identifiant: 'admin',
            role: 'administrateur',
          },
        },
      });
    } else {
      res.status(401).json({
        success: false,
        error: {
          message: 'Identifiant ou mot de passe incorrect',
        },
      });
    }
  });
}