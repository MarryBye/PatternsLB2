import readline from "readline";
import {
    UserDatabase,
    UserService,
    ModeratorService,
    AdminService,
    SuperAdminService
} from "./classes.js";

const db = new UserDatabase("./src/data/users.json");

const us = new UserService(db);
const ms = new ModeratorService(db);
const as = new AdminService(db);
const ss = new SuperAdminService(db);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ask = (q) => new Promise(r => rl.question(q, r));

console.log("CLI ready. Commands: register, login, list, get, delete, warn, mute, admin, exit");

while (true) {
    const cmd = await ask("\n> ");

    if (cmd === "exit") {
        rl.close();
        break;
    }

    if (cmd === "register") {
        const name = await ask("name: ");
        const email = await ask("email: ");
        const password = await ask("password: ");
        console.log(us.register(name, email, password));
    }

    else if (cmd === "login") {
        const email = await ask("email: ");
        const password = await ask("password: ");
        console.log(us.authenticate(email, password));
    }

    else if (cmd === "list") {
        console.log(as.listUsers());
    }

    else if (cmd === "get") {
        const id = Number(await ask("id: "));
        console.log(as.getUser(id));
    }

    else if (cmd === "delete") {
        const id = Number(await ask("id: "));
        as.deleteUser(id);
        console.log("deleted");
    }

    else if (cmd === "warn") {
        const id = Number(await ask("id: "));
        console.log(ms.warnUser(id));
    }

    else if (cmd === "mute") {
        const id = Number(await ask("id: "));
        const duration = Number(await ask("duration: "));
        console.log(ms.muteUser(id, duration));
    }

    else if (cmd === "admin") {
        const name = await ask("name: ");
        const email = await ask("email: ");
        const password = await ask("password: ");
        console.log(ss.createAdmin(name, email, password));
    }

    else {
        console.log("unknown command");
    }
}