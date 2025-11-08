import { connectDB } from './db_connection.js'; // или где у тебя
import {User} from "./userModel.js";

//
// async function showUsers() {
//      const db = await connectDB();              // получаем подключение
//      const users = db.collection('users');      // выбираем коллекцию
//      const allUsers = await users.find({}).toArray(); // находим всех
//      console.log(allUsers);
// }
//
// showUsers().catch(console.error);

// async function addUser(user) {
//      const db = await connectDB();                // подключаемся
//      const users = db.collection('users');        // выбираем коллекцию
//      const result = await users.insertOne(user);  // добавляем документ
//      console.log(`User added with _id:`,
//          JSON.stringify(result, null, 2) ,
//      );
// }

// await addUser({ fullName: 'Alice', email: 'alice@example.com', password: '123456', login: '111222' });

async function test_add(user) {
     const newUser = new User(user)
     await newUser.create();
     console.log("aaa", newUser);
}
await test_add({ fullName: 'Alice', email: 'alice@example.com', password: '123456', login: '111222' });
