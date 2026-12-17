import express from 'express';

const healthRoutes = express.Router();

healthRoutes.get('/', (req, res) => {
res.status(200).json({
    success: true,
    message: 'Server is healthy',
    status: 'healthy',
    timestamp: new Date().toISOString(),
 });
});

export default healthRoutes;