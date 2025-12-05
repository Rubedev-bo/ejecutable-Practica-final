const express = require('express');
const path = require('path');
const child = require('child_process');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`OLS app serving at http://localhost:${PORT}`);
  // Try to open the default browser (Windows `start`)
  try {
    if (process.platform === 'win32') {
      child.exec(`start http://localhost:${PORT}`);
    } else if (process.platform === 'darwin') {
      child.exec(`open http://localhost:${PORT}`);
    } else {
      child.exec(`xdg-open http://localhost:${PORT}`);
    }
  } catch (e) {
    console.log('Could not open browser automatically:', e.message);
  }
});
