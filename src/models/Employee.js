class Employee {
    constructor(name, email, level, phoneNumber = null) {
        this.name = name;
        this.email = email;
        this.level = Number(level);
        this.phoneNumber = phoneNumber;
        this.createdAt = Date.now();
    }

    toJSON() {
        return {
            name: this.name,
            email: this.email,
            level: this.level,
            phoneNumber: this.phoneNumber
        };
    }
}

module.exports = Employee;
