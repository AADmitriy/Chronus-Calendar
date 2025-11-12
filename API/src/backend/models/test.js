import { connectDB } from './db_connection.js'; // или где у тебя
import {User} from "./userModel.js";
import {Calendar} from "./calendarModel.js";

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

// async function test_add(user) {
//      const newUser = new User(user)
//      await newUser.create();
//      console.log("aaa", newUser);
// }
// await test_add({ fullName: 'Alice', email: 'alice@example.com', password: '123456', login: '111222' });


// async function test_add_calend(calend) {
//      const newCalendar = new Calendar(calend)
//      await newCalendar.create();
//      console.log("aaa", newCalendar);
// }
// await test_add_calend({ owner_id: 'aaaaaaaaaaaaaaaaaaaaaaaa', name: 'alice@example.com', events: [] });


async function test_upd_calend(id, calend) {
     const newCalendar = new Calendar(calend)
     await newCalendar.update(id);
     console.log("aaa", newCalendar);
}

await test_upd_calend("6910d6f1aa767c3698b1f64b", {editors: {"6910d6f1aa767c3698b1f64b": true}});



