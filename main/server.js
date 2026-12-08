const express = require("express");
const db = require("./database");

const app = express();

app.use(express.json());

app.get("/test-database", function(req, res) {
    db.query("SHOW TABLES", function(error, results) {
        if (error) {
            console.log(error);
            res.status(500).send("Database connection failed.");
        }
        else {
            console.log("Database connected successfully!");
            res.json(results);
        }
    });
});

app.listen(3000, function() {
    console.log("Server running on port 3000");
});