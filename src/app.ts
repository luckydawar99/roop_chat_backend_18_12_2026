import express from 'express';
import chatRoutes from './routes/chatRoutes';
import userRoutes from './routes/userRoutes';
import { errorHandler, notFound } from './middleware/errorHandler';

const app = express();

app.use(express.json());
app.use('/chat', chatRoutes);
app.use('/user', userRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
