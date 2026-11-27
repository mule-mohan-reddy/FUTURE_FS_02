
const bcrypt = require("bcryptjs");
const readline = require("readline");
const db = require("./config/db");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question("Enter admin username: ", (username) => {
    rl.question("Enter admin password: ", async (password) => {

        if (!username.trim() || !password) {
            console.log("Username and password are required.");
            rl.close();
            db.end();
            return;
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 12);

            db.query(
                "INSERT INTO users (username, password_hash) VALUES (?, ?)",
                [username.trim(), hashedPassword],
                (err, result) => {
                    if (err) {
                        console.log("Error:", err.message);
                    } else {
                        console.log("Admin account created successfully!");
                    }

                    rl.close();
                    db.end();
                }
            );
        } catch (error) {
            console.log("Error creating admin:", error.message);
            rl.close();
            db.end();
        }
    });
});
