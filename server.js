const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data', 'gastos.json');

app.use(bodyParser.json());
app.use(express.static('public'));

function loadData() {
    if (!fs.existsSync(DATA_FILE)) {
        return { gastos: [], lugares: [] };
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
}

function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/datos', (req, res) => {
    const data = loadData();
    res.json(data);
});

app.post('/api/gastos', (req, res) => {
    const data = loadData();
    const gasto = req.body;
    gasto.id = Date.now();
    data.gastos.push(gasto);
    
    if (!data.lugares.includes(gasto.lugar)) {
        data.lugares.push(gasto.lugar);
    }
    
    saveData(data);
    res.json({ success: true, gasto, lugares: data.lugares });
});

app.delete('/api/gastos/:id', (req, res) => {
    const data = loadData();
    const id = parseInt(req.params.id);
    data.gastos = data.gastos.filter(g => g.id !== id);
    saveData(data);
    res.json({ success: true });
});

app.post('/api/guardar', (req, res) => {
    const data = loadData();
    if (req.body.gastos) data.gastos = req.body.gastos;
    if (req.body.lugares) data.lugares = req.body.lugares;
    saveData(data);
    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
