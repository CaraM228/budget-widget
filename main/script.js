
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

let categories = [];
let income = 0;
let expenses = [];

//choose an icon for each category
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

//display categories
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
}

//edit category budget
function editCategory(index) {
    let newBudget = prompt("Enter your new budget amount:");

    if (newBudget === null || newBudget.trim() === "") {
        return;
    }

    newBudget = Number(newBudget);

    if (!Number.isFinite(newBudget) || newBudget <= 0) {
        alert("Please enter a valid budget amount.");
        return;
    }

    categories[index].budget = newBudget;

    displayCategories();
    updateOverview();
}


//add
categoryForm.addEventListener("submit", function(event) {
    event.preventDefault();

    let categoryName = document.getElementById("category-name").value.trim();
    let categoryBudget = Number(document.getElementById("category-budget").value);

    if (categoryName === "" || categoryBudget <= 0 || !Number.isFinite(categoryBudget)) {
        alert("Please enter a category name and a valid budget amount.");
        return;
    }

    categories.push({
        name: categoryName,
        budget: categoryBudget,
        spent: 0
    });

    displayCategories();
    updateExpenseCategories();
    updateOverview();

    categoryForm.reset();
});

//delete
function deleteCategory(index) {
    categories.splice(index, 1);

    displayCategories();
    updateExpenseCategories();
    updateOverview();
}

//update expense category options
function updateExpenseCategories() {
    expenseCategory.innerHTML = '<option value="">Choose a category</option>';

    categories.forEach(function(category, index) {
        expenseCategory.innerHTML += `
            <option value="${index}">${category.name}</option>
        `;
    });
}

//add expense
expenseForm.addEventListener("submit", function(event) {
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

    categories[categoryIndex].spent += expenseAmount;

    expenses.push({
        name: expenseName,
        amount: expenseAmount,
        categoryName: categories[categoryIndex].name,
        date: new Date().toLocaleDateString()
    });

    displayCategories();
    updateOverview();
    displayExpenses();

    expenseForm.reset();
});


//add emergency purchase
emergencyForm.addEventListener("submit", function(event) {
    event.preventDefault();

    let emergencyName = document.getElementById("emergency-name").value.trim();
    let emergencyAmount = Number(document.getElementById("emergency-amount").value);

    if (emergencyName === "" || !Number.isFinite(emergencyAmount) || emergencyAmount <= 0) {
        alert("Please enter valid emergency purchase details.");
        return;
    }

    expenses.push({
        name: emergencyName,
        amount: emergencyAmount,
        categoryName: "Emergency Purchase",
        date: new Date().toLocaleDateString()
    });

    updateOverview();
    displayExpenses();

    emergencyForm.reset();

    alert("Emergency purchase added successfully!");
});


//display spending history
function displayExpenses() {
    historyContainer.innerHTML = "";

    expenses.forEach(function(expense) {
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

//save
incomeForm.addEventListener("submit", function(event) {
    event.preventDefault();

    let enteredIncome = Number(incomeInput.value);

    if (!Number.isFinite(enteredIncome) || enteredIncome <= 0) {
        alert("Please enter a valid income amount.");
        return;
    }

    income = enteredIncome;

    updateOverview();

    incomeForm.reset();
});

//update budget overview
function updateOverview() {
    let totalSpent = 0;

    expenses.forEach(function(expense) {
        totalSpent += expense.amount;
    });

    let remaining = income - totalSpent;

    document.getElementById("total-income").textContent =
        "$" + income.toFixed(2);

    document.getElementById("total-spent").textContent =
        "$" + totalSpent.toFixed(2);

    document.getElementById("remaining").textContent =
        "$" + remaining.toFixed(2);
}

//initial budget overview
displayCategories();
updateExpenseCategories();
updateOverview();

//add savings goal
goalForm.addEventListener("submit", function(event) {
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
    goals.push({
        name: goalName,
        target: goalTarget,
        saved: goalSaved
    });
    displayGoals();
    goalForm.reset();
});

//display the savings goal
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
//add debt function
debtForm.addEventListener("submit", function(event) {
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

    debts.push({
        name: debtName,
        total: debtTotal,
        paid: debtPaid
    });

    displayDebts();
    debtForm.reset();
});

//debt display function
function displayDebts() {
    debtContainer.innerHTML = "";

    debts.forEach(function(debt) {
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
            </div>
        `;
    });
}


//display spending breakdown chart
let budgetChart;

function displayBudgetChart() {
    let chartCanvas = document.getElementById("budget-chart");

    let categoryNames = [];
    let categorySpending = [];

    categories.forEach(function(category) {
        categoryNames.push(category.name);
        categorySpending.push(category.spent);
    });

    if (budgetChart) {
        budgetChart.destroy();
    }

    budgetChart = new Chart(chartCanvas, {
        type: "pie",

        data: {
            labels: categoryNames,

            datasets: [{
                label: "Amount Spent",
                data: categorySpending
            }]
        },

        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

//initial chart
displayBudgetChart();
