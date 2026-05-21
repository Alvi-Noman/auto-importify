const express = require('express');
const cors = require('cors');
const fs = require('fs');
const { spawn } = require('child_process');

const app = express();
app.use(cors());
app.use(express.json());

let botProcess = null;

// ===== START BOT =====
app.post('/api/start', (req, res) => {
  const { products } = req.body;

  if (!products || products.length === 0) {
    return res.status(400).json({ error: 'No products provided' });
  }

  if (botProcess && !botProcess.killed) {
    return res.status(400).json({ error: 'Bot is already running' });
  }

  // Write products.json
  fs.writeFileSync('products.json', JSON.stringify(products, null, 2));

  // 🔥 Clear failed.txt at the start of every new session
  fs.writeFileSync('failed.txt', '');

  // Start bot
  botProcess = spawn('node', ['bot.js'], { cwd: __dirname });

  botProcess.on('close', () => {
    botProcess = null;
  });

  res.json({ message: 'Bot started ✅' });
});

// ===== BOT STATUS =====
app.get('/api/status', (req, res) => {
  // 🔥 Check process actually exists and is alive
  const isRunning = botProcess !== null && !botProcess.killed;
  res.json({ running: isRunning });
});

// ===== STOP BOT =====
app.post('/api/stop', (req, res) => {
  if (botProcess) {
    botProcess.kill();
    botProcess = null;
    res.json({ message: 'Bot stopped ✅' });
  } else {
    res.json({ message: 'Bot is not running' });
  }
});

// ===== STREAM LOGS =====
app.get('/api/logs', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  if (!botProcess || botProcess.killed) {
    res.write(`data: Bot is not running\n\n`);
    return res.end();
  }

  botProcess.stdout.on('data', (data) => {
    const lines = data.toString().split('\n');
    lines.forEach(line => {
      if (line.trim()) res.write(`data: ${line}\n\n`);
    });
  });

  botProcess.stderr.on('data', (data) => {
    res.write(`data: [ERROR] ${data.toString()}\n\n`);
  });

  botProcess.on('close', () => {
    res.write(`data: ✅ Bot finished\n\n`);
    res.end();
  });

  req.on('close', () => {
    // client disconnected, don't kill bot
  });
});

// ===== FAILED PRODUCTS =====
app.get('/api/failed', (req, res) => {
  try {
    const data = fs.readFileSync('failed.txt', 'utf8');
    const links = data.split('\n').filter(Boolean);
    res.json({ failed: links });
  } catch {
    res.json({ failed: [] });
  }
});

app.listen(5000, () => console.log('Backend running on http://localhost:5000'));