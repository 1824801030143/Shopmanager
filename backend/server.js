import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import productRoutes  from './routes/products.js';
import supplierRoutes from './routes/suppliers.js';
import customerRoutes from './routes/customers.js';
import orderRoutes    from './routes/orders.js';
import dashboardRoutes from './routes/dashboard.js';
import authRoutes     from './routes/auth.js';

dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static('uploads'));

app.use('/api/auth',      authRoutes);
app.use('/api/products',  productRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/orders',    orderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({ message: err.message });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);

// Graceful shutdown — fix EADDRINUSE on restart
process.on('SIGTERM', () => server.close());
process.on('SIGINT',  () => { server.close(); process.exit(0); });
