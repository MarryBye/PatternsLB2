import { readFileSync, writeFileSync } from "fs";
import { User } from "./models.js";

export class UserDatabase {
    static #instance;

    #data = {};
    #dataFilename;
    
    constructor(dataFilename) {
        if (!UserDatabase.#instance) {
            UserDatabase.#instance = this;
            
            this.#dataFilename = dataFilename;
            this.#data = JSON.parse(
                readFileSync(this.#dataFilename, "utf-8")
            );   
        }
        return UserDatabase.#instance;
    };

    #save() {
        writeFileSync(
            this.#dataFilename,
            JSON.stringify(this.#data, null, 2)
        );
    }

    #generateId() {
        this.#data.meta.lastUserId++;
        this.#save();
        return this.#data.meta.lastUserId;
    }

    list() {
        return this.#data.objects;
    };

    get(id) {
        return this.#data.objects.find(user => user.id === id);
    };

    create(data) {
        const { name, email, password, role } = data;
        const newUser = {
            id: this.#generateId(),
            name,
            email,
            password,
            role,
            warns: 0,
            mute_duration: 0
        };

        this.#data.objects.push(newUser);
        this.#save();

        return newUser;
    };

    update(id, data) {
        const { name, email, password, role, warns, mute_duration } = data;
        const updatedUser = this.get(id);

        if (name)
            updatedUser.name = name;
        if (email)
            updatedUser.email = email;
        if (password)
            updatedUser.password = password;
        if (role)
            updatedUser.role = role;
        if (warns)
            updatedUser.warns = warns
        if (mute_duration)
            updatedUser.mute_duration = mute_duration

        this.#save();

        return updatedUser;
    }

    delete(id) {
        const deletedUser = this.get(id);
        this.#data.objects = this.#data.objects.filter((user) => user.id != deletedUser.id);
        this.#save()
    };

    deleteAll() {
        this.#data.objects = [];
        this.#save();
    };
};

class BaseService {
    constructor(repo) {
        this.repo = repo;
    }
}

export class UserService extends BaseService {
    isExists(email) {
        return this.repo.list().some(u => u.email === email);
    }

    authenticate(email, password) {
        return this.repo.list().find(
            u => u.email === email && u.password === password
        );
    }

    changePassword(id, newPassword) {
        const user = this.repo.get(id);
        if (!user) return null;

        return this.repo.update(id, { password: newPassword });
    }

    register(name, email, password) {
        if (this.isExists(email)) return null;

        return this.repo.create({
            name,
            email,
            password,
            role: "user"
        });
    }
}

export class ModeratorService extends BaseService {

    warnUser(id) {
        const user = this.repo.get(id);
        if (!user) return null;

        user.warns++;

        if (user.warns >= 3) {
            user.mute_duration = 60;
            user.warns = 0;
        }

        this.repo.update(id, user);
        return user;
    }

    muteUser(id, duration) {
        const user = this.repo.get(id);
        if (!user) return null;

        user.mute_duration = duration;

        this.repo.update(id, user);
        return user;
    }
}

export class AdminService extends ModeratorService {

    listUsers() {
        return this.repo.list();
    }

    getUser(id) {
        return this.repo.get(id);
    }

    deleteUser(id) {
        this.repo.delete(id);
    }

    resetPassword(id, newPassword) {
        const user = this.repo.get(id);
        if (!user) return null;

        user.password = newPassword;

        this.repo.update(id, user);
        return user;
    }
}

export class SuperAdminService extends AdminService {
    createAdmin(name, email, password) {
        return this.repo.create({
            name,
            email,
            password,
            role: "admin"
        });
    }
}