// server.js
const express = require('express');
const path = require('path');
const app = express();

const PORT = process.env.PORT || 4000;

// Serve static Angular files
app.use(express.static(path.join(__dirname, 'dist/ClientApp')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/ClientApp/index.html'));
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
