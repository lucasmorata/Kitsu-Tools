const fs = require('fs');
const fetch = require('node-fetch');
const { dialog } = require('electron').remote;

document.getElementById('download-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const url = document.getElementById('url').value;
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const type = document.getElementById('type').value;
  const episode = document.getElementById('episode').value;

  try {
    const loginRes = await fetch(url + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: username, password: password })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;

    const headers = { Authorization: 'Bearer ' + token };
    const query = type === 'shots' ? 'shots' : 'assets';
    const filter = episode ? `?episode=${episode}` : '';

    const dataRes = await fetch(url + `/api/${query}${filter}`, { headers });
    const data = await dataRes.json();

    const csv = [Object.keys(data[0]).join(',')].concat(data.map(obj => Object.values(obj).join(','))).join('\n');

    const { filePath } = await dialog.showSaveDialog({
      title: 'Save CSV',
      defaultPath: `${type}_${episode || 'all'}.csv`
    });

    if (filePath) {
      fs.writeFileSync(filePath, csv);
      alert('Fichier CSV téléchargé avec succès.');
    }
  } catch (err) {
    console.error(err);
    alert('Erreur lors du téléchargement.');
  }
});
