import cron from "node-cron";
import {NotificationController} from "../controllers/notificationsController.js";


cron.schedule("*/300 * * * * *", async () => {
    try{
        await NotificationController.sendNotification() 
    }
    catch (error) {
        console.error(error)
    }
});