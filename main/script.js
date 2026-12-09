
const API_URL = "http://localhost:3000";

const expenseForm = document.getElementById("expense-form");
const expenseCategory = document.getElementById("expense-category");

const categoryForm = document.getElementById("category-form");
const categoryContainer = document.getElementById("category-container");

const incomeForm = document.getElementById("income-form");
const incomeInput = document.getElementById("income");

const historyContainer = document.getElementById("history-container");
const emergencyForm = document.getElementById("emergency-form");

const goalForm = document.getElementById("goal-form");
const goalContainer = document.getElementById("goal-container");

const debtForm = document.getElementById("debt-form");
const debtContainer = document.getElementById("debt-container");

let debts = [];
let goals = [];
let emergencies = [];
let categories = [];
let income = 0;
let expenses = [];

async function loadBudgetData() {
    try {
        let incomeResponse = await fetch(API_URL + "/api/income");
        let incomeData = await incomeResponse.json();
        income = Number(incomeData.income) || 0;

        let categoryResponse = await fetch(API_URL + "/api/categories");
        categories = await categoryResponse.json();

        let expenseResponse = await fetch(API_URL + "/api/expenses");
        expenses = await expenseResponse.json();

        let emergencyResponse = await fetch(API_URL + "/api/emergencies");
        emergencies = await emergencyResponse.json();

        let goalResponse = await fetch(API_URL + "/api/goals");
        goals = await goalResponse.json();

        let debtResponse = await fetch(API_URL + "/api/debts");
        let debtData = await debtResponse.json();

        debts = debtData.map(function(debt) {
            return {
                ...debt,
                total: debt.amount
            };
        });

        console.log("Budget data loaded successfully!");

    } catch (error) {
        console.log("Could not load budget data:", error);
    }

    displayCategories();
    updateExpenseCategories();
    displayExpenses();
    displayGoals();
    displayDebts();
    updateOverview();
}

async function sendToAPI(url, method, data) {
    try {
        let response = await fetch(API_URL + url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: data === undefined ? undefined : JSON.stringify(data)
        });

        let result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return null;
        }

        return result;

    } catch (error) {
        console.log("API error:", error);
        alert("Could not connect to the server. Make sure it is running.");
        return null;
    }
}

function getCategoryIcon(categoryName) {
    let category = categoryName.toLowerCase();

    if (category.includes("rent") || category.includes("housing")) {
        return "bi-house";
    }
    else if (category.includes("groceries") || category.includes("food")) {
        return "bi-cart";
    }
    else if (category.includes("transportation") || category.includes("car")) {
        return "bi-car-front";
    }
    else if (category.includes("bill")) {
        return "bi-receipt";
    }
    else if (category.includes("entertainment")) {
        return "bi-controller";
    }
    else if (category.includes("shopping")) {
        return "bi-bag";
    }
    else if (category.includes("health")) {
        return "bi-heart-pulse";
    }
    else {
        return "bi-wallet2";
    }
}

function displayCategories() {
    categoryContainer.innerHTML = "";

    categories.forEach(function(category, index) {
        let icon = getCategoryIcon(category.name);

        let percentage = (category.spent / category.budget) * 100;

        if (percentage > 100) {
            percentage = 100;
        }

        let warning = "";

        if (category.spent >= category.budget * 0.8) {
            warning = "Your " + category.name + " budget is almost used up!";
        }

        categoryContainer.innerHTML += `
            <div class="category-card">
                <i class="bi ${icon}"></i>

                <h3>${category.name}</h3>

                <p>Budget: $${category.budget.toFixed(2)}</p>
                <p>Spent: $${category.spent.toFixed(2)}</p>

                <button type="button" onclick="editCategory(${index})">Edit Budget</button>

                <button type="button" onclick="deleteCategory(${index})">Delete</button>

                <div class="progress">
                    <div class="progress-bar" style="width: ${percentage}%"></div>
                </div>

                <p class="budget-warning">${warning}</p>
            </div>
        `;
    });

    updateOverview();
}

async function editCategory(index) {
    let newBudget = prompt("Enter your new budget amount:");

    if (newBudget === null || newBudget.trim() === "") {
        return;
    }

    newBudget = Number(newBudget);

    if (!Number.isFinite(newBudget) || newBudget <= 0) {
        alert("Please enter a valid budget amount.");
        return;
    }

    let result = await sendToAPI("/api/categories/" + categories[index].id, "PUT", {
        budget: newBudget
    });

    if (result) {
        categories[index] = result.category;
        displayCategories();
    }
}

categoryForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    let categoryName = document.getElementById("category-name").value.trim();
    let categoryBudget = Number(document.getElementById("category-budget").value);

    if (categoryName === "" || categoryBudget <= 0 || !Number.isFinite(categoryBudget)) {
        alert("Please enter a category name and a valid budget amount.");
        return;
    }

    let result = await sendToAPI("/api/categories", "POST", {
        name: categoryName,
        budget: categoryBudget
    });

    if (result) {
        categories.push(result.category);

        displayCategories();
        updateExpenseCategories();

        categoryForm.reset();
    }
});

async function deleteCategory(index) {
    let result = await sendToAPI("/api/categories/" + categories[index].id, "DELETE");

    if (result) {
        categories.splice(index, 1);

        displayCategories();
        updateExpenseCategories();
    }
}

function updateExpenseCategories() {
    expenseCategory.innerHTML = '<option value="">Choose a category</option>';

    categories.forEach(function(category, index) {
        expenseCategory.innerHTML += `
            <option value="${index}">${category.name}</option>
        `;
    });
}

expenseForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    let expenseName = document.getElementById("expense-name").value.trim();
    let expenseAmount = Number(document.getElementById("expense-amount").value);
    let categoryIndex = Number(expenseCategory.value);

    if (
        expenseName === "" ||
        expenseAmount <= 0 ||
        !Number.isFinite(expenseAmount) ||
        expenseCategory.value === "" ||
        !categories[categoryIndex]
    ) {
        alert("Please enter all expense details.");
        return;
    }

    let result = await sendToAPI("/api/expenses", "POST", {
        name: expenseName,
        amount: expenseAmount,
        categoryName: categories[categoryIndex].name
    });

    if (result) {
        expenses.push(result.expense);

        categories[categoryIndex].spent += expenseAmount;

        displayCategories();
        displayExpenses();

        expenseForm.reset();
    }
});

//add emergency purchase
emergencyForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    let emergencyName = document.getElementById("emergency-name").value.trim();
    let emergencyAmount = Number(document.getElementById("emergency-amount").value);

    if (emergencyName === "" || !Number.isFinite(emergencyAmount) || emergencyAmount <= 0) {
        alert("Please enter valid emergency purchase details.");
        return;
    }

    let result = await sendToAPI("/api/emergencies", "POST", {
        name: emergencyName,
        amount: emergencyAmount
    });

    if (result) {
        emergencies.push(result.emergency);

        displayExpenses();
        updateOverview();

        emergencyForm.reset();

        alert("Emergency purchase added successfully!");
    }
});

function displayExpenses() {
    historyContainer.innerHTML = "";

    let allExpenses = expenses.concat(
        emergencies.map(function(emergency) {
            return {
                name: emergency.name,
                amount: emergency.amount,
                categoryName: "Emergency Purchase",
                date: emergency.date
            };
        })
    );

    allExpenses.forEach(function(expense) {
        historyContainer.innerHTML += `
            <div class="history-item">
                <strong>${expense.name}</strong>
                <p>${expense.date}</p>
                <p>${expense.categoryName}</p>
                <strong>$${expense.amount.toFixed(2)}</strong>
            </div>
        `;
    });
}

//clear spending history
document.getElementById("clear-history").addEventListener("click", async function() {
    let confirmClear = confirm("Are you sure you want to clear your spending history?");

    if (confirmClear) {
        let result = await sendToAPI("/api/expenses/history", "DELETE");

        if (result) {
            expenses = [];
            emergencies = [];

            categories.forEach(function(category) {
                category.spent = 0;
            });

            displayCategories();
            displayExpenses();
            updateOverview();

            alert("Spending history cleared!");
        }
    }
});

//save income
incomeForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    let enteredIncome = Number(incomeInput.value);

    if (incomeInput.value.trim() === "" || !Number.isFinite(enteredIncome) || enteredIncome <= 0) {
        alert("Please enter a valid income amount.");
        return;
    }

    let result = await sendToAPI("/api/income", "POST", {
        income: enteredIncome
    });

    if (result !== null) {
        income = Number(result.income) || enteredIncome;

        updateOverview();

        alert("Income saved successfully!");

        incomeForm.reset();
    }
});

//add savings goal
goalForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    let goalName = document.getElementById("goal-name").value.trim();
    let goalTarget = Number(document.getElementById("goal-target").value);
    let goalSaved = Number(document.getElementById("goal-saved").value);

    if (
        goalName === "" ||
        !Number.isFinite(goalTarget) ||
        !Number.isFinite(goalSaved) ||
        goalTarget <= 0 ||
        goalSaved < 0 ||
        goalSaved > goalTarget
    ) {
        alert("Please enter valid savings goal details.");
        return;
    }

    let result = await sendToAPI("/api/goals", "POST", {
        name: goalName,
        target: goalTarget,
        saved: goalSaved
    });

    if (result) {
        goals.push(result.goal);

        displayGoals();
        goalForm.reset();
    }
});

function displayGoals() {
    goalContainer.innerHTML = "";

    goals.forEach(function(goal) {
        let percentage = (goal.saved / goal.target) * 100;

        goalContainer.innerHTML += `
            <div class="goal-card">
                <h3>${goal.name}</h3>

                <p>Saved: $${goal.saved.toFixed(2)}</p>
                <p>Goal: $${goal.target.toFixed(2)}</p>

                <div class="progress">
                    <div class="progress-bar" style="width: ${percentage}%"></div>
                </div>

                <p>${percentage.toFixed(0)}% completed</p>
            </div>
        `;
    });
}

//add debt
debtForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    let debtName = document.getElementById("debt-name").value.trim();
    let debtTotal = Number(document.getElementById("debt-total").value);
    let debtPaid = Number(document.getElementById("debt-paid").value);

    if (
        debtName === "" ||
        !Number.isFinite(debtTotal) ||
        !Number.isFinite(debtPaid) ||
        debtTotal <= 0 ||
        debtPaid < 0 ||
        debtPaid > debtTotal
    ) {
        alert("Please enter valid debt details.");
        return;
    }

    let result = await sendToAPI("/api/debts", "POST", {
        name: debtName,
        amount: debtTotal,
        paid: debtPaid
    });

    if (result) {
        debts.push({
            ...result.debt,
            total: result.debt.amount
        });

        displayDebts();
        debtForm.reset();
    }
});

function displayDebts() {
    debtContainer.innerHTML = "";

    debts.forEach(function(debt, index) {
        let remainingDebt = debt.total - debt.paid;

        let percentage = (debt.paid / debt.total) * 100;

        debtContainer.innerHTML += `
            <div class="debt-card">
                <h3>${debt.name}</h3>

                <p>Total: $${debt.total.toFixed(2)}</p>
                <p>Paid: $${debt.paid.toFixed(2)}</p>
                <p>Remaining: $${remainingDebt.toFixed(2)}</p>

                <div class="progress">
                    <div class="progress-bar" style="width: ${percentage}%"></div>
                </div>

                <p>${percentage.toFixed(0)}% paid</p>

                <button type="button" onclick="editDebt(${index})">Edit Debt</button>
                <button type="button" onclick="deleteDebt(${index})">Delete Debt</button>
            </div>
        `;
    });
}

//edit debt
async function editDebt(index) {
    let debtName = prompt("Enter the debt name:", debts[index].name);

    if (debtName === null || debtName.trim() === "") {
        return;
    }

    let debtTotal = Number(prompt("Enter the total debt amount:", debts[index].total));

    if (!Number.isFinite(debtTotal) || debtTotal <= 0) {
        alert("Please enter a valid debt amount.");
        return;
    }

    let debtPaid = Number(prompt("Enter the amount already paid:", debts[index].paid));

    if (!Number.isFinite(debtPaid) || debtPaid < 0 || debtPaid > debtTotal) {
        alert("Please enter a valid paid amount.");
        return;
    }

    let result = await sendToAPI("/api/debts/" + debts[index].id, "PUT", {
        name: debtName.trim(),
        amount: debtTotal,
        paid: debtPaid
    });

    if (result) {
        debts[index] = {
            ...result.debt,
            total: result.debt.amount
        };

        displayDebts();
    }
}

async function deleteDebt(index) {
    let confirmDelete = confirm("Are you sure you want to delete this debt?");

    if (confirmDelete) {
        let result = await sendToAPI("/api/debts/" + debts[index].id, "DELETE");

        if (result) {
            debts.splice(index, 1);

            displayDebts();
        }
    }
}

//update budget overview
function updateOverview() {
    let totalSpent = 0;

    expenses.forEach(function(expense) {
        totalSpent += Number(expense.amount) || 0;
    });

    emergencies.forEach(function(emergency) {
        totalSpent += Number(emergency.amount) || 0;
    });

    let remaining = income - totalSpent;

    document.getElementById("total-income").textContent = "$" + income.toFixed(2);
    document.getElementById("total-spent").textContent = "$" + totalSpent.toFixed(2);
    document.getElementById("remaining").textContent = "$" + remaining.toFixed(2);
}

loadBudgetData();
