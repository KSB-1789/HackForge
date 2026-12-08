import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import mongoose from "mongoose";
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import messageRoutes from "./routes/messageRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import errorHandler from './middleware/errorHandler.js';

const app = express();

// Render terminates TLS at its proxy, so trust its forwarded headers.
app.set('trust proxy', 1);
app.use(express.json());

app.get('/api/health', (req,res)=>{
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: "Database unavailable."
        });
    }

    res.json({success: true, data: { status: 'ok', database: 'connected'}});
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks',taskRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/files", fileRoutes);

// Unmatched API paths should stay JSON instead of falling through to the SPA.
app.use('/api', (req, res)=>{
    res.status(404).json({success: false, message: "Not found"});
});

// In production the API and the built client share one origin. In development
// Vite serves the client on its own port, so this mount is skipped when no
// build exists.
const clientDist = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../client/dist'
);

if (fs.existsSync(path.join(clientDist, 'index.html'))) {
    app.use(express.static(clientDist, {
        index: false,
        setHeaders(res, filePath){
            if (filePath.endsWith('index.html')) {
                res.setHeader('Cache-Control', 'no-cache');
            }
        }
    }));

    // Express 5 removed the bare '*' route pattern, so use middleware for the
    // client-side router fallback.
    app.use((req, res, next)=>{
        if (req.method !== 'GET' || req.path.startsWith('/api')) {
            return next();
        }
        res.sendFile(path.join(clientDist, 'index.html'));
    });
}

app.use(errorHandler);

export default app;
