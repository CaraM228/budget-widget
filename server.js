const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

//Allow server to read JSON data
app.use(express.json());

//Serve the frontend files (HTML, CSS, JS)
app.use(express.static('public'));

//Path to our simple "database" file
const dataPath = path.join(__dirname, 'data', 'budget.json');

// get the current budget
app.get('/api/budget', (req, res) => {
  const data = fs.readFileSync(dataPath, 'utf8');
  res.json(JSON.parse(data));
});

// save the whole budget
app.post('/api/budget', (req, res) => {
  fs.writeFileSync(dataPath, JSON.stringify(req.body, null, 2));
  res.json({ message: 'Budget saved successfully' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});