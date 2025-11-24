const api = {
  users: '/api/users',
  accounts: '/api/accounts'
};

// Función genérica para consumir la API
async function fetchJSON(url, options) {
  const res = await fetch(url, options);
  let data;

  try {
    data = await res.json();
  } catch {
    throw new Error('Respuesta no válida del servidor (no es JSON)');
  }

  if (!res.ok) throw new Error(data.error || 'Error en la petición');
  return data;
}


// USUARIOS
async function loadUsers() {
  const users = await fetchJSON(api.users);
  const userSelect = document.getElementById('userSelect');
  userSelect.innerHTML = '';
  
  users.forEach(u => {
    const opt = document.createElement('option');
    opt.value = u.userId;
    opt.textContent = `${u.identification} - ${u.names}`;
    userSelect.appendChild(opt);
  });
}

// Registrar usuario
document.getElementById('userForm').addEventListener('submit', async e => {
  e.preventDefault();
  const userId = document.getElementById('userId').value.trim();
  const userName = document.getElementById('userName').value.trim();

  if (!userId || !userName) {
    document.getElementById('userMsg').textContent = 'Por favor, completa todos los campos.';
    return;
  }

  try {
    await fetchJSON(api.users, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identification: userId, names: userName })
    });
    document.getElementById('userMsg').textContent = '✅ Usuario registrado con éxito.';
    document.getElementById('userForm').reset();
    loadUsers();
  } catch (err) {
    console.log(err);
    document.getElementById('userMsg').textContent = '❌ Error al registrar usuario.';
  }
});

// CUENTAS 
document.getElementById('accountForm').addEventListener('submit', async e => {
  e.preventDefault();
  const identificacion = document.getElementById('userSelect').value;
  const tipoCuenta = document.getElementById('accountType').value;
  try {
    await fetchJSON(api.accounts, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: identificacion, type: tipoCuenta })
    });
    document.getElementById('accountMsg').textContent = '✅ Cuenta creada con éxito.';
    loadAccounts();
  } catch {
    document.getElementById('accountMsg').textContent = '❌ Error al crear cuenta.';
  }
});

// Cargar todas las cuentas existentes
async function loadAccounts() {
  const users = await fetchJSON(api.users);
  const allAccounts = [];
  for (const u of users) {
    const accs = await fetchJSON(`${api.accounts}/user/${u.userId}`);
    accs.forEach(a => allAccounts.push({ ...a, user: u.names  }));
  }

  const accountsList = document.getElementById('accountsList');
  const accountSelect = document.getElementById('accountSelect');
  accountsList.innerHTML = '';
  accountSelect.innerHTML = '';

  allAccounts.forEach(acc => {
    const div = document.createElement('div');
    div.className = 'border p-2 mb-2 rounded';
    div.innerHTML = `
      <strong>${acc.user}</strong> — 
      <strong>ID:</strong> ${acc.accountId} |
      <strong>Tipo:</strong> ${acc.type} |
      <strong>Saldo:</strong> $${acc.balance.toFixed(2)}
    `;
    accountsList.appendChild(div);

    const opt = document.createElement('option');
    opt.value = acc.accountId;
    opt.textContent = `${acc.accountId} (${acc.type})`;
    accountSelect.appendChild(opt);
  });
}

//MOVIMIENTOS 
document.getElementById('txForm').addEventListener('submit', async e => {
  e.preventDefault();
  const accountId = document.getElementById('accountSelect').value;
  const type = document.getElementById('txType').value;
  const monto = parseFloat(document.getElementById('amount').value);

  if (!accountId || !monto || monto <= 0) {
    document.getElementById('txMsg').textContent = 'Ingrese datos válidos.';
    return;
  }

  try {
    const result = await fetchJSON(`${api.accounts}/${accountId}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, amount: monto })
    });

    document.getElementById('txMsg').textContent = '✅ Movimiento realizado correctamente.';
    document.getElementById('txForm').reset();
    loadAccounts();
  } catch (err) {
    console.error('❌ Error en el movimiento:', err);
    document.getElementById('txMsg').textContent = `❌ ${err.message}`;
  }
});

//INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', () => {
  loadUsers();
  loadAccounts();
});
