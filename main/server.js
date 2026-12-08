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


 //get all categories
app.get("/api/categories", function(req, res) {
    db.query("SELECT * FROM Categories", function(error, results) {
        if (error) {
            console.log(error);
            return res.status(500).json({ message: "Could not get categories." });
        }

        res.json(results);
    });
});

//add category
app.post("/api/categories", function(req, res) {
    let categoryName = req.body.name;
    let categoryBudget = Number(req.body.budget);

    if (!categoryName || !Number.isFinite(categoryBudget) || categoryBudget <= 0) {
        return res.status(400).json({ message: "Please enter valid category details." });
    }

    db.query(
        "INSERT INTO Categories (category_name, budget_amount) VALUES (?, ?)",
        [categoryName, categoryBudget],
        function(error, results) {
            if (error) {
                console.log(error);
                return res.status(500).json({ message: "Could not add category." });
            }

            res.status(201).json({
                message: "Category added successfully!",
                category_id: results.insertId
            });
        }
    );
});
