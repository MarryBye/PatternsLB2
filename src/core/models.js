export class User {

    constructor({ id, name, email, password, role }) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;

        this.warns = 0;
        this.mute_duration = 0;
    }

    isMuted() {
        return this.mute_duration > 0;
    }
}