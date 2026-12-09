const express = require("express");

const app = express();

app.use(function(req, res, next) {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

app.use(express.json());
app.use(express.static(__dirname));

let income = 0;
let categories = [];
let expenses = [];
let emergencies = [];
let goals = [];
let debts = [];

app.get("/", function(req, res) {
    res.send("Budgeting Widget API is running!");
});

app.get("/api/income", function(req, res) {
    res.json({ income: income });
});

app.post("/api/income", function(req, res) {
    let newIncome = Number(req.body.income);

    if (!Number.isFinite(newIncome) || newIncome < 0) {
        return res.status(400).json({ message: "Please enter valid income." });
    }

    income = newIncome;

    res.json({
        message: "Income saved successfully!",
        income: income
    });
});

app.get("/api/categories", function(req, res) {
    res.json(categories);
});

app.post("/api/categories", function(req, res) {
    let categoryName = req.body.name;
    let categoryBudget = Number(req.body.budget);

    if (!categoryName || !Number.isFinite(categoryBudget) || categoryBudget <= 0) {
        return res.status(400).json({ message: "Please enter valid category details." });
    }

    let category = {
        id: Date.now(),
        name: categoryName,
        budget: categoryBudget,
        spent: 0
    };

    categories.push(category);

    res.status(201).json({
        message: "Category added!",
        category: category
    });
});

app.put("/api/categories/:id", function(req, res) {
    let category = categories.find(function(item) {
        return item.id === Number(req.params.id);
    });

    if (!category) {
        return res.status(404).json({ message: "Category not found." });
    }

    if (req.body.name !== undefined) {
        if (typeof req.body.name !== "string" || !req.body.name.trim()) {
            return res.status(400).json({ message: "Category name cannot be empty." });
        }

        category.name = req.body.name.trim();
    }

    if (req.body.budget !== undefined) {
        let newBudget = Number(req.body.budget);

        if (!Number.isFinite(newBudget) || newBudget <= 0) {
            return res.status(400).json({ message: "Please enter a valid budget." });
        }

        category.budget = newBudget;
    }

    res.json({
        message: "Category updated!",
        category: category
    });
});

app.delete("/api/categories/:id", function(req, res) {
    let categoryIndex = categories.findIndex(function(item) {
        return item.id === Number(req.params.id);
    });

    if (categoryIndex === -1) {
        return res.status(404).json({ message: "Category not found." });
    }

    categories.splice(categoryIndex, 1);

    res.json({ message: "Category deleted!" });
});

app.get("/api/expenses", function(req, res) {
    res.json(expenses);
});

app.post("/api/expenses", function(req, res) {
    let expenseName = req.body.name;
    let expenseAmount = Number(req.body.amount);
    let categoryName = req.body.categoryName;

    if (!expenseName || !Number.isFinite(expenseAmount) || expenseAmount <= 0 || !categoryName) {
        return res.status(400).json({ message: "Please enter valid expense details." });
    }

    let category = categories.find(function(item) {
        return item.name === categoryName;
    });

    if (!category) {
        return res.status(404).json({ message: "Category not found." });
    }

    let expense = {
        id: Date.now(),
        name: expenseName,
        amount: expenseAmount,
        categoryName: categoryName,
        date: new Date().toLocaleDateString()
    };

    expenses.push(expense);
    category.spent += expenseAmount;

    res.status(201).json({
        message: "Expense added!",
        expense: expense
    });
});

app.delete("/api/expenses/:id", function(req, res) {
    let expenseIndex = expenses.findIndex(function(item) {
        return item.id === Number(req.params.id);
    });

    if (expenseIndex === -1) {
        return res.status(404).json({ message: "Expense not found." });
    }

    let expense = expenses[expenseIndex];

    let category = categories.find(function(item) {
        return item.name === expense.categoryName;
    });

    if (category) {
        category.spent -= expense.amount;
    }

    expenses.splice(expenseIndex, 1);

    res.json({ message: "Expense deleted!" });
});

app.delete("/api/expenses", function(req, res) {
    expenses = [];
    emergencies = [];

    categories.forEach(function(category) {
        category.spent = 0;
    });

    res.json({ message: "Spending history cleared!" });
});

app.get("/api/emergencies", function(req, res) {
    res.json(emergencies);
});

app.post("/api/emergencies", function(req, res) {
    let emergencyName = req.body.name;
    let emergencyAmount = Number(req.body.amount);

    if (!emergencyName || !Number.isFinite(emergencyAmount) || emergencyAmount <= 0) {
        return res.status(400).json({ message: "Please enter valid emergency purchase details." });
    }

    let emergency = {
        id: Date.now(),
        name: emergencyName,
        amount: emergencyAmount,
        date: new Date().toLocaleDateString()
    };

    emergencies.push(emergency);

    res.status(201).json({
        message: "Emergency purchase added!",
        emergency: emergency
    });
});

app.get("/api/goals", function(req, res) {
    res.json(goals);
});

app.post("/api/goals", function(req, res) {
    let goalName = req.body.name;
    let goalTarget = Number(req.body.target);
    let goalSaved = Number(req.body.saved);

    if (!goalName || !Number.isFinite(goalTarget) || goalTarget <= 0 ||
        !Number.isFinite(goalSaved) || goalSaved < 0 || goalSaved > goalTarget) {
        return res.status(400).json({ message: "Please enter valid savings goal details." });
    }

    let goal = {
        id: Date.now(),
        name: goalName,
        target: goalTarget,
        saved: goalSaved
    };

    goals.push(goal);

    res.status(201).json({
        message: "Savings goal added!",
        goal: goal
    });
});

app.put("/api/goals/:id", function(req, res) {
    let goal = goals.find(function(item) {
        return item.id === Number(req.params.id);
    });

    if (!goal) {
        return res.status(404).json({ message: "Savings goal not found." });
    }

    if (req.body.saved !== undefined) {
        let newSaved = Number(req.body.saved);

        if (!Number.isFinite(newSaved) || newSaved < 0 || newSaved > goal.target) {
            return res.status(400).json({ message: "Please enter a valid saved amount." });
        }

        goal.saved = newSaved;
    }

    res.json({
        message: "Savings goal updated!",
        goal: goal
    });
});

app.delete("/api/goals/:id", function(req, res) {
    let goalIndex = goals.findIndex(function(item) {
        return item.id === Number(req.params.id);
    });

    if (goalIndex === -1) {
        return res.status(404).json({ message: "Savings goal not found." });
    }

    goals.splice(goalIndex, 1);

    res.json({ message: "Savings goal deleted!" });
});

app.get("/api/debts", function(req, res) {
    res.json(debts);
});

app.post("/api/debts", function(req, res) {
    let debtName = req.body.name;
    let debtAmount = Number(req.body.amount);
    let debtPaid = Number(req.body.paid || 0);
    let debtDate = req.body.dueDate || "";

    if (!debtName || !Number.isFinite(debtAmount) || debtAmount <= 0 ||
        !Number.isFinite(debtPaid) || debtPaid < 0 || debtPaid > debtAmount) {
        return res.status(400).json({ message: "Please enter valid debt details." });
    }

    app.put("/api/debts/:id", function(req, res) {
    let debt = debts.find(function(item) {
        return item.id === Number(req.params.id);
    });

    if (!debt) {
        return res.status(404).json({ message: "Debt not found." });
    }

    let newName = req.body.name;
    let newAmount = Number(req.body.amount);
    let newPaid = Number(req.body.paid);

    if (!newName || !Number.isFinite(newAmount) || newAmount <= 0 ||
        !Number.isFinite(newPaid) || newPaid < 0 || newPaid > newAmount) {
        return res.status(400).json({ message: "Please enter valid debt details." });
    }

    debt.name = newName;
    debt.amount = newAmount;
    debt.paid = newPaid;

    res.json({
        message: "Debt updated!",
        debt: debt
    });
});

    let debt = {
        id: Date.now(),
        name: debtName,
        amount: debtAmount,
        paid: debtPaid,
        dueDate: debtDate
    };

    debts.push(debt);

    res.status(201).json({
        message: "Debt added!",
        debt: debt
    });
});

app.put("/api/debts/:id", function(req, res) {
    let debt = debts.find(function(item) {
        return item.id === Number(req.params.id);
    });

    if (!debt) {
        return res.status(404).json({ message: "Debt not found." });
    }

    if (req.body.paid !== undefined) {
        let newPaid = Number(req.body.paid);

        if (!Number.isFinite(newPaid) || newPaid < 0 || newPaid > debt.amount) {
            return res.status(400).json({ message: "Please enter a valid payment amount." });
        }

        debt.paid = newPaid;
    }

    res.json({
        message: "Debt updated!",
        debt: debt
    });
});

app.delete("/api/debts/:id", function(req, res) {
    let debtIndex = debts.findIndex(function(item) {
        return item.id === Number(req.params.id);
    });

    if (debtIndex === -1) {
        return res.status(404).json({ message: "Debt not found." });
    }

    debts.splice(debtIndex, 1);

    res.json({ message: "Debt deleted!" });
});

app.listen(3000, function() {
    console.log("Server running on port 3000");
});
