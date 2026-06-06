import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import cors from 'cors';
import connectDB from './config/db.js';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoute.js';
import userRoutes from './routes/userRoutes.js';
import shopRoutes from './routes/shopRoute.js';
import itemRoutes from './routes/itemRoute.js';
import orderRoutes from './routes/orderRoute.js';
import http from 'http';
import { Server } from 'socket.io';
import { socketHandler } from './socket.js';


const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors:(
  {
    origin: 'https://foodie-ochre-one.vercel.app',
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true
})
})

app.set("io", io);

const PORT = process.env.PORT || 5000;
app.use(cors(
  {
    origin: 'https://foodie-ochre-one.vercel.app',
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true
}));
app.use(cookieParser());
app.use(express.json());

app.use(express.urlencoded({extended:true}));

app.use("/api/auth/", authRoutes);
app.use("/api/user/", userRoutes);
app.use("/api/shop/", shopRoutes);
app.use("/api/item/", itemRoutes);
app.use("/api/order/", orderRoutes);

socketHandler(io);

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed", err);
  });
