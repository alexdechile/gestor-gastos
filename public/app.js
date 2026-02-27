const API_URL = 'http://localhost:3000/api';

let gastos = [];
let lugares = [];
let sortBy = 'fecha';

const loginScreen = document.getElementById('login-screen');
const appScreen = document.getElementById('app-screen');
const loginForm = document.getElementById('login-form');
const gastoForm = document.getElementById('gasto-form');
const logoutBtn = document.getElementById('logout-btn');
const totalYearEl = document.getElementById('total-year');
const gastosContainer = document.getElementById('gastos-container');
const lugaresList = document.getElementById('lugares-list');
const sortBtns = document.querySelectorAll('.sort-btn');

const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

document.getElementById('fecha').valueAsDate = new Date();

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginScreen.classList.remove('active');
    appScreen.classList.add('active');
    cargarDatos();
});

logoutBtn.addEventListener('click', async () => {
    await guardarDatos();
    appScreen.classList.remove('active');
    loginScreen.classList.add('active');
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
});

gastoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const monto = parseFloat(document.getElementById('monto').value);
    const fecha = document.getElementById('fecha').value;
    const lugar = document.getElementById('lugar').value.trim();
    
    if (!monto || !fecha || !lugar) return;
    
    const gasto = { monto, fecha, lugar };
    
    try {
        const res = await fetch(`${API_URL}/gastos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(gasto)
        });
        const data = await res.json();
        
        if (data.success) {
            gastos.push(data.gasto);
            lugares = data.lugares;
            actualizarLugares();
            renderGastos();
            actualizarTotal();
            gastoForm.reset();
            document.getElementById('fecha').valueAsDate = new Date();
        }
    } catch (err) {
        console.error('Error:', err);
    }
});

sortBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        sortBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        sortBy = btn.dataset.sort;
        renderGastos();
    });
});

async function cargarDatos() {
    try {
        const res = await fetch(`${API_URL}/datos`);
        const data = await res.json();
        gastos = data.gastos || [];
        lugares = data.lugares || [];
        actualizarLugares();
        renderGastos();
        actualizarTotal();
    } catch (err) {
        console.error('Error:', err);
    }
}

async function guardarDatos() {
    try {
        await fetch(`${API_URL}/guardar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ gastos, lugares })
        });
    } catch (err) {
        console.error('Error:', err);
    }
}

function actualizarLugares() {
    lugaresList.innerHTML = '';
    lugares.sort().forEach(lugar => {
        const option = document.createElement('option');
        option.value = lugar;
        lugaresList.appendChild(option);
    });
}

function actualizarTotal() {
    const añoActual = new Date().getFullYear();
    const total = gastos
        .filter(g => new Date(g.fecha).getFullYear() === añoActual)
        .reduce((sum, g) => sum + g.monto, 0);
    totalYearEl.textContent = `$${total.toFixed(2)}`;
}

function renderGastos() {
    const añoActual = new Date().getFullYear();
    let gastosOrdenados = [...gastos].filter(g => new Date(g.fecha).getFullYear() === añoActual);
    
    if (sortBy === 'fecha') {
        gastosOrdenados.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    } else {
        gastosOrdenados.sort((a, b) => a.lugar.localeCompare(b.lugar));
    }
    
    if (gastosOrdenados.length === 0) {
        gastosContainer.innerHTML = '<p style="text-align:center;color:var(--gray);padding:20px;">No hay gastos registrados</p>';
        return;
    }
    
    if (sortBy === 'fecha') {
        renderPorFecha(gastosOrdenados);
    } else {
        renderPorLugar(gastosOrdenados);
    }
}

function renderPorFecha(gastosOrdenados) {
    const grupos = {};
    
    gastosOrdenados.forEach(gasto => {
        const mes = new Date(gasto.fecha).getMonth();
        if (!grupos[mes]) grupos[mes] = [];
        grupos[mes].push(gasto);
    });
    
    let html = '';
    
    for (let i = 11; i >= 0; i--) {
        if (grupos[i] && grupos[i].length > 0) {
            html += `<div class="month-group">
                <div class="month-header">${meses[i]}</div>`;
            
            grupos[i].forEach(gasto => {
                html += renderGastoItem(gasto);
            });
            
            html += '</div>';
        }
    }
    
    gastosContainer.innerHTML = html;
    agregarEventosEliminar();
}

function renderPorLugar(gastosOrdenados) {
    const grupos = {};
    
    gastosOrdenados.forEach(gasto => {
        if (!grupos[gasto.lugar]) grupos[gasto.lugar] = [];
        grupos[gasto.lugar].push(gasto);
    });
    
    const lugaresOrdenados = Object.keys(grupos).sort();
    
    let html = '';
    
    lugaresOrdenados.forEach(lugar => {
        html += `<div class="lugar-group">
            <div class="lugar-header">${lugar}</div>`;
        
        grupos[lugar].forEach(gasto => {
            html += renderGastoItem(gasto);
        });
        
        html += '</div>';
    });
    
    gastosContainer.innerHTML = html;
    agregarEventosEliminar();
}

function renderGastoItem(gasto) {
    const fecha = new Date(gasto.fecha);
    const fechaFormateada = fecha.toLocaleDateString('es-ES', { 
        day: '2-digit', 
        month: 'short',
        year: 'numeric'
    });
    
    return `<div class="gasto-item" data-id="${gasto.id}">
        <div class="gasto-info">
            <span class="gasto-lugar">${gasto.lugar}</span>
            <span class="gasto-fecha">${fechaFormateada}</span>
        </div>
        <div style="display:flex;align-items:center;">
            <span class="gasto-monto">$${gasto.monto.toFixed(2)}</span>
            <button class="gasto-delete" data-id="${gasto.id}">X</button>
        </div>
    </div>`;
}

function agregarEventosEliminar() {
    document.querySelectorAll('.gasto-delete').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = parseInt(btn.dataset.id);
            
            try {
                const res = await fetch(`${API_URL}/gastos/${id}`, {
                    method: 'DELETE'
                });
                const data = await res.json();
                
                if (data.success) {
                    gastos = gastos.filter(g => g.id !== id);
                    renderGastos();
                    actualizarTotal();
                }
            } catch (err) {
                console.error('Error:', err);
            }
        });
    });
}
