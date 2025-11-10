import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';
import { ErrorHandlerMiddleware } from './middlewares/errorHandler.middleware';
import { DatabaseConnection } from './config/database';

// Charger les variables d'environnement
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middlewares globaux
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// Route de santé
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Bank Manager API is running' });
});

// Middleware de gestion des erreurs (doit être en dernier)
app.use(ErrorHandlerMiddleware.handle);

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
});

// Gestion de l'arrêt propre
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await DatabaseConnection.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await DatabaseConnection.disconnect();
  process.exit(0);
});