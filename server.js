const express = require('express');
const app = express();
const cors = require('cors');
const path = require('path');
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));



// REGISTER
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ message: 'Uporabnik že obstaja' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: users.length + 1, username, password: hashedPassword };
  users.push(newUser);
  res.status(201).json({ message: 'Uporabnik registriran' });
});

// LOGIN
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Napačno uporabniško ime ali geslo' });
  }

  // Tokrat ne ustvarjamo JWT, saj smo odstranili to funkcionalnost
  res.json({ message: 'Prijava uspešna' });
});

// --- API ZA PILOTE ---
let piloti = [
  { id: 1, ime: 'Nina', licenca: 'L1', aeroklub: 'Ljubljana' },
  { id: 2, ime: 'Luka', licenca: 'L2', aeroklub: 'Maribor' }
];

// Seznam pilotov
app.get('/api/piloti', (req, res) => res.json(piloti));

// Dodaj pilot
app.post('/api/piloti', (req, res) => {
  const novi = { ...req.body, id: piloti.length + 1 };
  piloti.push(novi);
  res.status(201).json(novi);
});

// Posodobi pilota
app.put('/api/piloti/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = piloti.findIndex(p => p.id === id);
  if (index !== -1) {
    piloti[index] = { ...piloti[index], ...req.body };
    res.json(piloti[index]);
  } else {
    res.status(404).json({ message: 'Pilot ni najden' });
  }
});

// Izbriši pilota
app.delete('/api/piloti/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = piloti.findIndex(p => p.id === id);
  if (index !== -1) {
    const removed = piloti.splice(index, 1);
    res.json(removed[0]);
  } else {
    res.status(404).json({ message: 'Pilot ni najden' });
  }
});

// --- API ZA LETALA ---
let letala = [
  { id: 1, ime: 'Cessna', registracija: 'DDE-330' }
];

// Seznam letal
app.get('/api/letala', (req, res) => res.json(letala));

// Dodaj letalo
app.post('/api/letala', (req, res) => {
  const { ime, registracija } = req.body;
  
  // Preverimo, ali so potrebni podatki prisotni
  if (!ime || !registracija) {
    return res.status(400).json({ message: 'Ime in registracija sta obvezna.' });
  }
  
  const novoLetalo = { 
    id: letala.length ? Math.max(...letala.map(l => l.id)) + 1 : 1, // Avtomatski ID
    ime,
    registracija
  };
  
  letala.push(novoLetalo);
  res.status(201).json(novoLetalo);
});

// Posodobi letalo
app.put('/api/letala/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = letala.findIndex(l => l.id === id);
  
  if (index !== -1) {
    const { ime, registracija } = req.body;
    
    // Preverimo, ali so potrebni podatki prisotni
    if (!ime || !registracija) {
      return res.status(400).json({ message: 'Ime in registracija sta obvezna.' });
    }
    
    // Posodobimo letalo
    letala[index] = { ...letala[index], ime, registracija };
    res.json(letala[index]);
  } else {
    res.status(404).json({ message: 'Letalo ni najdeno' });
  }
});

// Izbriši letalo
app.delete('/api/letala/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = letala.findIndex(l => l.id === id);
  
  if (index !== -1) {
    const removed = letala.splice(index, 1);
    res.json(removed[0]);
  } else {
    res.status(404).json({ message: 'Letalo ni najdeno' });
  }
});


// Start strežnika
app.listen(port, () => console.log(`Server: http://localhost:${port}`));
