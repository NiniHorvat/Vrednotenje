const API_URL_PILOTI = 'http://localhost:3000/api/piloti';
const API_URL_LETALA = 'http://localhost:3000/api/letala';


document.addEventListener('keydown', (e) => {
  console.log('Pritisnjena tipka:', e.key);
});

// Funkcija za počistitev vseh pilotov v localStorage
function clearPiloti() {
  localStorage.removeItem('piloti'); // Odstrani vse pilote iz localStorage
  getPiloti(); // Osveži seznam pilotov
}


// Funkcija za pridobivanje pilotov (iz localStorage ali API-ja)
function getPiloti() {
  const piloti = JSON.parse(localStorage.getItem('piloti')); // Preberemo pilote iz localStorage

  if (piloti) {
    // Če so piloti v localStorage, jih prikažemo
    const pilotiList = document.getElementById('piloti-list');
    pilotiList.innerHTML = '';

    piloti.forEach(pilot => {
      const listItem = document.createElement('li');
      listItem.className = 'bg-gray-100 p-3 rounded shadow-sm flex justify-between items-center';
      listItem.innerHTML = `
        <div>
          <strong>${pilot.ime} ${pilot.priimek}</strong> - ${pilot.licenca} (${pilot.aeroklub})
        </div>
        <div>
          <button onclick="editPilot(${pilot.id}, '${pilot.ime}', '${pilot.priimek}', '${pilot.licenca}', '${pilot.aeroklub}')" class="bg-yellow-400 text-white px-3 py-1 rounded mr-2 hover:bg-yellow-500">Uredi</button>
          <button onclick="deletePilot(${pilot.id})" class="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Izbriši</button>
        </div>
      `;
      pilotiList.appendChild(listItem);
    });
  } else {
    // Če podatkov ni v localStorage, jih naložimo iz API-ja
    axios.get(API_URL_PILOTI)
      .then(response => {
        const piloti = response.data;
        localStorage.setItem('piloti', JSON.stringify(piloti)); // Shrani podatke v localStorage
        getPiloti(); // Osveži seznam
      })
      .catch(error => {
        toastr.error('Napaka pri pridobivanju pilotov!');
        prikaziObvestilo('Napaka', 'Napaka pri pridobivanju pilotov.');
        console.error(error);
      });
  }
}


// Funkcija za pridobivanje letal (iz localStorage ali API-ja)
function getLetala() {
  const letala = JSON.parse(localStorage.getItem('letala')); // Preberemo letala iz localStorage

  if (letala) {
    // Če so letala v localStorage, jih prikažemo
    const letalaList = document.getElementById('letala-list');
    letalaList.innerHTML = ''; // Počistimo seznam pred dodajanjem novih elementov

    letala.forEach(letalo => {
      const listItem = document.createElement('li');
      listItem.className = 'bg-gray-100 p-3 rounded shadow-sm flex justify-between items-center';
      listItem.innerHTML = `
        <div>
          <strong>${letalo.ime} - ${letalo.registracija}</strong>
        </div>
        <div>
          <button onclick="editLetalo(${letalo.id}, '${letalo.ime}', '${letalo.registracija}')" class="bg-yellow-400 text-white px-3 py-1 rounded mr-2 hover:bg-yellow-500">Uredi</button>
          <button onclick="deleteLetalo(${letalo.id})" class="delete-button bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Izbriši</button>
        </div>
      `;
      letalaList.appendChild(listItem);
    });
  } else {
    // Če podatkov ni v localStorage, jih naložimo iz API-ja
    axios.get(API_URL_LETALA)
      .then(response => {
        const letala = response.data;
        localStorage.setItem('letala', JSON.stringify(letala)); // Shrani podatke v localStorage
        getLetala(); // Osveži seznam
      })
      .catch(error => {
        console.error('Napaka pri pridobivanju letal:', error);
      });
  }
}

// Funkcija za dodajanje novega pilota (z shranjevanjem v localStorage)
document.getElementById('dodaj-pilota-form').addEventListener('submit', function (e) {
  e.preventDefault();

  const id = document.getElementById('pilot-id').value; // Preverimo ID pilota
  const noviPilot = {
    ime: document.getElementById('ime').value,
    priimek: document.getElementById('priimek').value,
    licenca: document.getElementById('licenca').value,
    aeroklub: document.getElementById('aeroklub').value
  };

  let piloti = JSON.parse(localStorage.getItem('piloti')) || []; // Preberemo pilote iz localStorage

  if (id) {
    // Posodobimo pilota
    const index = piloti.findIndex(pilot => pilot.id === parseInt(id));
    if (index !== -1) {
      piloti[index] = { ...piloti[index], ...noviPilot }; // Posodobimo podatke
    }
  } else {
    // Dodelimo nov ID (če gre za nov dodatek)
    noviPilot.id = piloti.length > 0 ? piloti[piloti.length - 1].id + 1 : 1;
    piloti.push(noviPilot); // Dodamo novega pilota v seznam
  }

  // Shrani posodobljen seznam pilotov v localStorage
  localStorage.setItem('piloti', JSON.stringify(piloti));

  // Sinhroniziraj s strežnikom (pošiljanje podatkov na strežnik)
  axios.post(API_URL_PILOTI, noviPilot)
    .then(response => {
      console.log('Pilot dodan:', response.data);
      getPiloti(); // Osveži seznam pilotov
      clearForm(); // Počisti obrazec
      Swal.fire({
        icon: 'success',
        title: 'Uspešno!',
        text: 'Pilot je bil uspešno dodan!',
      });
    })
    .catch(error => {
      console.error('Napaka pri dodajanju pilota:', error);
    });
});

// Funkcija za dodajanje novega letala
// Funkcija za dodajanje novega letala (z shranjevanjem v localStorage)
document.getElementById('dodaj-letalo-form').addEventListener('submit', function (e) {
  e.preventDefault();

  const id = document.getElementById('letalo-id').value; // Preverimo ID letala
  const novoLetalo = {
    ime: document.getElementById('ime-letala').value,
    registracija: document.getElementById('registracija').value
  };

  let letala = JSON.parse(localStorage.getItem('letala')) || []; // Preberemo letala iz localStorage

  // Če imamo ID, posodobimo letalo, sicer ga dodamo kot novo
  if (id) {
    // Poiščemo letalo, ki ga želimo posodobiti
    const index = letala.findIndex(letalo => letalo.id === parseInt(id));
    if (index !== -1) {
      letala[index] = { ...letala[index], ...novoLetalo }; // Posodobimo podatke
    }
  } else {
    // Dodelimo nov ID (če gre za nov dodatek)
    novoLetalo.id = letala.length > 0 ? letala[letala.length - 1].id + 1 : 1;
    letala.push(novoLetalo); // Dodamo novo letalo v seznam
  }

  // Shrani posodobljen seznam letal v localStorage
  localStorage.setItem('letala', JSON.stringify(letala));

  // Sinhroniziraj s strežnikom (pošiljanje podatkov na strežnik)
  axios.post(API_URL_LETALA, novoLetalo)
    .then(response => {
      console.log('Letalo dodano:', response.data);
      getLetala(); // Osveži seznam letal
      clearFormLetalo(); // Počisti obrazec
      Swal.fire({
        icon: 'success',
        title: 'Uspešno!',
        text: 'Letalo je bilo uspešno dodano!',
      });
    })
    .catch(error => {
      console.error('Napaka pri dodajanju letala:', error);
    });
});


// Funkcija za urejanje pilota
function editPilot(id, ime, priimek, licenca, aeroklub) {
  document.getElementById('pilot-id').value = id;
  document.getElementById('ime').value = ime;
  document.getElementById('priimek').value = priimek;
  document.getElementById('licenca').value = licenca;
  document.getElementById('aeroklub').value = aeroklub;
  document.getElementById('form-heading').innerText = '✏️ Uredi pilota';
}

// Funkcija za urejanje letala
function editLetalo(id, ime, registracija) {
  document.getElementById('letalo-id').value = id;
  document.getElementById('ime-letala').value = ime;
  document.getElementById('registracija').value = registracija;
  document.getElementById('form-heading-letalo').innerText = '✏️ Uredi letalo';
}

// Funkcija za brisanje pilota
// Funkcija za brisanje pilota
function deletePilot(id) {
  // Pokažemo potrditveno obvestilo pred brisanjem
  Swal.fire({
    title: 'Ali ste prepričani?',
    text: "To dejanje bo trajno izbrisalo pilota!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Da, izbriši!',
    cancelButtonText: 'Prekliči',
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      // Če uporabnik potrdi, izvedemo dejanje brisanja
      axios.delete(`${API_URL_PILOTI}/${id}`)
        .then(response => {
          console.log('Pilot izbrisan:', response.data);
          
          // Posodobi seznam pilotov v localStorage
          let piloti = JSON.parse(localStorage.getItem('piloti'));
          piloti = piloti.filter(pilot => pilot.id !== id);
          localStorage.setItem('piloti', JSON.stringify(piloti));

          // Ponovno naloži seznam pilotov
          getPiloti(); // Osveži seznam

          // Prikaz uspešnega obvestila po izbrisu
          Swal.fire({
            icon: 'success',
            title: 'Uspešno!',
            text: 'Pilot je bil uspešno izbrisan!',
          });
        })
        .catch(error => {
          console.error('Napaka pri brisanju pilota:', error);
          Swal.fire({
            icon: 'error',
            title: 'Napaka!',
            text: 'Prišlo je do napake pri brisanju pilota.',
          });
        });
    } else {
      // Če uporabnik prekliče, pokažemo obvestilo, da je brisanje preklicano
      Swal.fire({
        icon: 'info',
        title: 'Preklicano',
        text: 'Brisanje pilota je bilo preklicano.',
      });
    }
  });
}

// Funkcija za dodajanje dogodkov za brisanje
function dodajDogodekBrisanja() {
  const buttons = document.querySelectorAll('.delete-button');
  buttons.forEach(button => {
    button.addEventListener('click', function() {
      const id = button.getAttribute('data-id'); // pridobi id iz atributa
      deletePilot(id); // pokliče funkcijo deletePilot
    });
  });
}




// Funkcija za brisanje letala
function deleteLetalo(id) {
  // Pokažemo potrditveno obvestilo pred brisanjem
  Swal.fire({
    title: 'Ali ste prepričani?',
    text: "To dejanje bo trajno izbrisalo letalo!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Da, izbriši!',
    cancelButtonText: 'Prekliči',
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      // Če uporabnik potrdi, izvedemo dejanje brisanja
      axios.delete(`${API_URL_LETALA}/${id}`)
        .then(response => {
          console.log('Letalo izbrisano:', response.data);
          getLetala(); // Ponovno naloži seznam letal
          // Prikaz uspešnega obvestila po izbrisu
          Swal.fire({
            icon: 'success',
            title: 'Uspešno!',
            text: 'Letalo je bilo uspešno izbrisano!',
          });
        })
        .catch(error => {
          console.error('Napaka pri brisanju letala:', error);
          Swal.fire({
            icon: 'error',
            title: 'Napaka!',
            text: 'Prišlo je do napake pri brisanju letala.',
          });
        });
    } else {
      // Če uporabnik prekliče, pokažemo obvestilo, da je brisanje preklicano
      Swal.fire({
        icon: 'info',
        title: 'Preklicano',
        text: 'Brisanje letala je bilo preklicano.',
      });
    }
  });
}


//iskanje 
// Filtriranje pilotov
document.getElementById('iskanje-pilotov').addEventListener('input', function (e) {
  const query = e.target.value.toLowerCase();
  const vsiPiloti = Array.from(document.querySelectorAll('#piloti-list > li'));

  vsiPiloti.forEach(li => {
    const text = li.textContent.toLowerCase();
    li.style.display = text.includes(query) ? 'flex' : 'none';
  });
});

//filtriranje letal
// Filtriranje letal
document.getElementById('iskanje-letal').addEventListener('input', function (e) {
  const query = e.target.value.toLowerCase();
  const vsaLetala = Array.from(document.querySelectorAll('#letala-list > li'));

  vsaLetala.forEach(li => {
    const text = li.textContent.toLowerCase();
    li.style.display = text.includes(query) ? 'flex' : 'none';
  });
});



// Bližnjica za iskanje pilotov (Ctrl + F)
document.addEventListener('keydown', function(event) {
  if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
    event.preventDefault(); // Preprečimo privzeto delovanje
    document.getElementById('iskanje-pilotov').focus(); // Osredotočimo se na iskalno polje
    toastr.info('Začnite iskati pilota...', 'Bližnjica za iskanje');
  }
});

// Bližnjica za odjavo (Ctrl + L)
document.addEventListener('keydown', function(event) {
  if ((event.ctrlKey || event.metaKey) && event.key === 'l') {
    event.preventDefault(); // Preprečimo privzeto delovanje
    document.getElementById('logout-btn').click(); // Kliknemo na gumb za odjavo
    toastr.info('Izvršena je odjava!', 'Bližnjica za odjavo');
  }
});


// Funkcija za čiščenje obrazca za pilota
function clearForm() {
  document.getElementById('pilot-id').value = '';
  document.getElementById('ime').value = '';
  document.getElementById('priimek').value = '';
  document.getElementById('licenca').value = '';
  document.getElementById('aeroklub').value = '';
}

// Funkcija za čiščenje obrazca za letalo
function clearFormLetalo() {
  document.getElementById('letalo-id').value = '';
  document.getElementById('ime-letala').value = '';
  document.getElementById('registracija').value = '';
}

// Gumb za odjavo
document.getElementById('logout-btn').addEventListener('click', function() {
  window.location.href = 'index.html'; // Pojdi na index.html
});



// GOVOR
function govor(text) {
  const govor = new SpeechSynthesisUtterance(text);
  govor.lang = 'sl-SI';
  speechSynthesis.speak(govor);
}

// Osnovni ukazi
function pozdrav() {
  govor("Pozdravljen, pilot!");
}

function odjava() {
  govor("Odjavljam vas.");
  window.location.href = 'index.html';
}

function galerija() {
  govor("Odpiram galerijo.");
  window.location.href = 'galerija.html';
}

function prikažiNaključnegaPilota() {
  const piloti = JSON.parse(localStorage.getItem('piloti')) || [];
  if (piloti.length > 0) {
    const randomPilot = piloti[Math.floor(Math.random() * piloti.length)];
    govor(`Naključni pilot je ${randomPilot.ime} ${randomPilot.priimek}, licenca: ${randomPilot.licenca}, aeroklub: ${randomPilot.aeroklub}.`);
  } else {
    govor('Ni shranjenih pilotov.');
  }
}

function počistiObrazce() {
  ['ime', 'priimek', 'licenca', 'aeroklub', 'drugi'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  govor('Obrazci so bili počiščeni.');
}

// === ANNYANG ===
if (annyang) {
  annyang.setLanguage('sl-SI');

  const ukazi = {
    'pozdravi me': pozdrav,
    'odjavi me': odjava,
    'galerija': galerija,
    'prikaži naključnega pilota': prikažiNaključnegaPilota,
    'počisti obrazec': počistiObrazce,
    'ustavi poslušanje': function () {
      govor("Ustavljam poslušanje.");
      annyang.abort();
      document.getElementById('mic-indikator').style.display = 'none';
    }
  };

  annyang.addCommands(ukazi);

  annyang.addCallback('start', () => {
    console.log('Začetek poslušanja');
    document.getElementById('mic-indikator').style.display = 'block';
    govor("Poslušam");
  });

  annyang.addCallback('end', () => {
    console.log('Konec poslušanja');
    document.getElementById('mic-indikator').style.display = 'none';
  });

  annyang.addCallback('result', function (fraze) {
    console.log("Prepoznano:", fraze[0]);
  });

  annyang.addCallback('error', function (err) {
    console.error("Napaka:", err);
  });

  // === ENKRATNO ZAŽENI Z TIPKO N ===
  let jeZaznano = false;

  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'n' && !jeZaznano) {
      jeZaznano = true;
      if (!annyang.isListening()) {
        annyang.start();
      }
    }
  });
}



// Inicializacija aplikacije
getPiloti();
getLetala();
