import express from 'express';
import cookieParser from "cookie-parser";
import apiRouter from "./src/backend/routers/apiRouter.js";
import "./src/backend/cron/notifications.js"

console.log(process.env)

const port = Number(process.env.BACK_PORT);
const app = express();
app.use(express.json());
app.use(cookieParser());

app.use("/api", apiRouter);

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
    console.log(`CLICK HERE to open html ${process.env.DOMAIN_BACK}`);
    console.log('Ctrl + C to stop');
});