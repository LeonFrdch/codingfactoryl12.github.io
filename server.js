const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const USERS = [
  {
    id: 1,
    username: 'admin',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    email: 'admin@codingfactoryl.de',
  },
  {
    id: 2,
    username: 'hosting',
    password: bcrypt.hashSync('hosting123', 10),
    role: 'customer',
    email: 'hosting@codingfactoryl.de',
  },
];

const HOSTING_SERVICES = [
  {
    id: 'uptime-kuma',
    name: 'Uptime Kuma',
    url: 'http://localhost:3001',
    status: 'online',
    description: 'Monitoring & Statuschecks',
    category: 'Monitoring',
  },
  {
    id: 'nextcloud',
    name: 'Nextcloud',
    url: 'http://localhost:8080',
    status: 'online',
    description: 'Dateien, Sync & Team-Cloud',
    category: 'Cloud',
  },
  {
    id: 'jellyfin',
    name: 'Jellyfin',
    url: 'http://localhost:8096',
    status: 'online',
    description: 'Media Center & Streaming',
    category: 'Media',
  },
  {
    id: 'arm-host',
    name: 'ARM Host',
    url: 'http://192.168.1.50',
    status: 'warning',
    description: 'Raspberry Pi / ARM-Server',
    category: 'Infrastructure',
  },
  {
    id: 'immich',
    name: 'Immich',
    url: 'http://localhost:2283',
    status: 'online',
    description: 'Fotos & Backup-Album',
    category: 'Photos',
  },
];

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'codingfactoryl-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: false },
  })
);

function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/login');
  }
  next();
}

function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    email: user.email,
  };
}

function createUser(username, password, role = 'customer') {
  const normalizedUsername = username.trim();

  if (!normalizedUsername || !password || password.length < 6) {
    return { error: 'Benutzername und Passwort mit mindestens 6 Zeichen erforderlich.' };
  }

  if (USERS.some((user) => user.username.toLowerCase() === normalizedUsername.toLowerCase())) {
    return { error: 'Benutzername bereits vorhanden.' };
  }

  const newUser = {
    id: Date.now(),
    username: normalizedUsername,
    password: bcrypt.hashSync(password, 10),
    role,
    email: `${normalizedUsername}@codingfactoryl.de`,
  };

  USERS.push(newUser);
  return { user: sanitizeUser(newUser) };
}

app.get('/api/session', (req, res) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ authenticated: false });
  }

  return res.json({
    authenticated: true,
    user: req.session.user,
  });
});

app.get('/api/services', (req, res) => {
  res.json({ services: HOSTING_SERVICES });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ message: 'Benutzername und Passwort erforderlich.' });
  }

  const user = USERS.find((entry) => entry.username === username);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Falsche Login-Daten.' });
  }

  req.session.user = sanitizeUser(user);

  return res.json({
    message: 'Erfolgreich angemeldet.',
    user: req.session.user,
  });
});

app.post('/api/register', (req, res) => {
  const { username, password } = req.body || {};
  const result = createUser(username, password, 'customer');

  if (result.error) {
    return res.status(400).json({ message: result.error });
  }

  req.session.user = result.user;

  return res.status(201).json({
    message: 'Account erfolgreich erstellt.',
    user: req.session.user,
  });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ message: 'Erfolgreich abgemeldet.' });
  });
});

app.get('/dashboard', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'register.html'));
});

app.use(express.static(__dirname));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server läuft auf http://localhost:${PORT}`);
  });
}

module.exports = app;
