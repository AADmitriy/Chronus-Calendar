import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRouter from './src/backend/routers/apiRouter.js';
import './src/backend/cron/notifications.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cookieParser());

// API
app.use("/api", apiRouter);

// React статика
app.use(express.static(path.join(__dirname, "../front/dist")));
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../front/dist/index.html"));
});

// export default app;
app.listen(3005, () => {
    console.log('Server running on port 3005');
    console.log('CLICK HERE to open html http://localhost:3005/');
    // console.log('Ctrl + C to stop');
});