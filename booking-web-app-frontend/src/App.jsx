import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login');
  const [adminSubView, setAdminSubView] = useState('users');
  const [mesaj, setMesaj] = useState({ text: '', tip: '' });
  const [formData, setFormData] = useState({ email: '', parola: '', nume: '', telefon: '', confirmParola: '' });
  const [allBookings, setAllBookings] = useState([]);
  const [hoteluri, setHoteluri] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [camere, setCamere] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [myBookings, setMyBookings] = useState([]);
  const [bookingDates, setBookingDates] = useState({ checkIn: '', checkOut: '' });

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if(savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);

      if(parsedUser.rol === 'ADMIN') {
        setView('admin-dashboard');
        fetchUsers();
      } else setView('home');

      if(parsedUser.rol === 'EMPLOYEE') {
        setView('employee-dashboard');
        fetchAllBookings();
      }
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8080/api/auth/login', {
        email: formData.email,
        parola: formData.parola
      });

      const loggedUser = res.data;
      setUser(loggedUser);
      localStorage.setItem('user', JSON.stringify(loggedUser));

      if(loggedUser.rol === 'ADMIN') {
        setView('admin-dashboard');
        fetchUsers();
      } else setView('home');

      if(loggedUser.rol === 'EMPLOYEE') {
        setView('employee-dashboard');
        fetchAllBookings();
      }

      setMesaj({ text: '', tip: '' });
    } catch (e) { setMesaj({ text: "Email sau parola incorecta", tip: 'error' });}
  };

  const handleResetParola = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8080/api/users/forgot-password', { email: formData.email });
      setMesaj({ text: res.data, tip: 'success' });
    } catch (e) { setMesaj({ text: "Eroare: Mail inexistent", tip: 'error' }); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if(formData.parola !== formData.confirmParola) return setMesaj({ text: "Parolele nu coincid", tip: 'error' });
    if(!regex.test(formData.parola)) return setMesaj({ text: "Parola prea slaba", tip: 'error' });

    try {
      await axios.post('http://localhost:8080/api/auth/register', { ...formData, rol: 'CLIENT' });
      setMesaj({ text: "Cont creat! Te poți loga.", tip: 'success' });
      setView('login');
    } catch (e) { setMesaj({ text: "Eroare la inregistrare", tip: 'error' });}
  };

  const fetchHotels = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/hotels/all');
      setHoteluri(res.data);
    } catch (e) { console.error("Eroare la incarcarea hotelurilor");}
  };

  const fetchRooms = async (hotel) => {
    try {
      const res = await axios.get(`http://localhost:8080/api/rooms/hotel/${hotel.id}`);
      setCamere(res.data);
      setSelectedHotel(hotel);
      if(user.rol !== 'ADMIN') setView('rooms');
    } catch (e) { console.error("Eroare la camere");}
  };

  const fetchAllBookings = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/bookings/all');
      setAllBookings(res.data);
    } catch (e) { console.error("Eroare la incarcarea rezervarilor");}
  };

  const handleStatusChange = async (id, statusNou) => {
    try {
      await axios.put(`http://localhost:8080/api/bookings/${id}/status?newStatus=${statusNou}`);
      alert(`Rezervare marcata ca: ${statusNou}`);
      fetchAllBookings();
    } catch (e) { alert("Eroare la schimbarea starii");
    }
  };

  const handleBooking = async (roomId) => {
    if(!bookingDates.checkIn || !bookingDates.checkOut) return alert("Selecteaza datele!");
    const confirmare = window.confirm(`Confirmi rezervarea pentru perioada ${bookingDates.checkIn} - ${bookingDates.checkOut}?`);
    if(!confirmare) return;

    try {
      await axios.post('http://localhost:8080/api/bookings/add', {userId: user.id, roomId: roomId, dataInceput: bookingDates.checkIn, dataSfarsit: bookingDates.checkOut});
      alert("Rezervare efectuata cu succes");
      fetchMyBookings();
    } catch (e) { alert(e.response?.data || "Camera este ocupata");}
  };

  const fetchMyBookings = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/bookings/user/${user.id}`);
      setMyBookings(res.data);
      setView('my-bookings');
    } catch (e) { console.error("Eroare istoric");}
  };

  const handleCancelBooking = async (b) => {
    const checkIn = new Date(b.dataInceput);
    const diff = (checkIn - new Date()) / (1000 * 3600 * 24);
    if(diff < 3) return alert("Anularea se face cu minim 3 zile inainte");

    if(window.confirm("Anulezi rezervarea?")) {
      await axios.delete(`http://localhost:8080/api/bookings/cancel/${b.id}`);
      fetchMyBookings();
    }
  };

  const fetchUsers = async () => {
    const res = await axios.get('http://localhost:8080/api/users/all');
    setUsers(res.data);
  };

  const handleDeleteUser = async (id) => {
    if(window.confirm("Sigur vrei sa stergi acest utilizator?")) {
      try {
        await axios.delete(`http://localhost:8080/api/users/delete/${id}`);
        alert("Utilizator eliminat");
        fetchUsers();
      } catch (error) {alert(error.response?.data || "Eroare la stergere");}
    }
  };

  const handleUpdateRole = async (id) => {
    const noulRol = prompt("Introdu noul rol (ADMIN, EMPLOYEE, CLIENT):").toUpperCase();
    if(['ADMIN', 'EMPLOYEE', 'CLIENT'].includes(noulRol)) {
      try {
        await axios.put(`http://localhost:8080/api/users/update-role/${id}?newRol=${noulRol}`);
        alert("Rol actualizat");
        fetchUsers();
      } catch (error) { alert("Eroare la actualizarea rolului");}
    } else alert("Rol invalid! Folosește: ADMIN, EMPLOYEE sau CLIENT.");
  };

  const handleAddHotel = async () => {
    const hotel = {nume: document.getElementById('hNume').value, oras: document.getElementById('hOras').value, stele: document.getElementById('hStele').value};
    await axios.post('http://localhost:8080/api/hotels/add', hotel);
    alert("Hotel adaugat");
    fetchHotels();
  };

  const handleEditHotel = async (hotel) => {
    const nouNume = prompt("Nume nou hotel:", hotel.nume);
    const nouOras = prompt("Oras nou:", hotel.oras);
    const noiStele = prompt("Numar stele nou (1-5):", hotel.stele);

    if(nouNume && nouOras && noiStele) {
      try {
        await axios.put(`http://localhost:8080/api/hotels/update/${hotel.id}`, {nume: nouNume, oras: nouOras, stele: noiStele});
        alert("Hotel actualizat cu succes");
        fetchHotels();
      } catch (error) { alert("Eroare la actualizarea hotelului");}
    }
  };

  const handleAddRoom = async () => {
    const room = {numarCamera: document.getElementById('rNumar').value, tip: document.getElementById('rTip').value,
      pret: document.getElementById('rPret').value, disponibil: true};
    await axios.post(`http://localhost:8080/api/rooms/add/${selectedHotel.id}`, room);
    alert("Camera adăugata");
    fetchRooms(selectedHotel);
  };

  const handleUpdatePrice = async (id) => {
    const pret = prompt("Tarif nou:");
    if(pret) {
      await axios.put(`http://localhost:8080/api/rooms/update-price/${id}?price=${pret}`);
      fetchRooms(selectedHotel);
    }
  };

  const filteredHotels = hoteluri.filter(h => {
    const nume = h.nume ? h.nume.toLowerCase() : "";
    const oras = h.oras ? h.oras.toLowerCase() : "";
    return nume.includes(searchTerm.toLowerCase()) || oras.includes(searchTerm.toLowerCase());
  });

  if (view === 'login' || view === 'register' || view === 'forgot-password') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.textPrimary}>
            {view === 'login' ? 'Autentificare' : view === 'register' ? 'Creare Cont' : 'Resetare'}
          </h2>
          {mesaj.text && <p style={{ color: mesaj.tip === 'error' ? '#ff4757' : '#2ecc71' }}>{mesaj.text}</p>}

          <form onSubmit={view === 'login' ? handleLogin : view === 'register' ? handleRegister : handleResetParola}>
            {view === 'register' && (
              <input type="text" placeholder="Nume" style={styles.input}
                onChange={e => setFormData({ ...formData, nume: e.target.value })} required />
            )}

            <input type="email" placeholder="Email" style={styles.input}
              onChange={e => setFormData({ ...formData, email: e.target.value })} required />

            {view !== 'forgot-password' && (
              <input type="password" placeholder="Parola" style={styles.input}
                onChange={e => setFormData({ ...formData, parola: e.target.value })} required />
            )}

            {view === 'register' && (
              <input type="password" placeholder="Confirma Parola" style={styles.input}
                onChange={e => setFormData({ ...formData, confirmParola: e.target.value })} required />
            )}

            <button type="submit" style={styles.buttonGreen}>
              {view === 'login' ? 'Intra in cont' : view === 'register' ? 'Inregistrare' : 'Trimite Mail de Resetare'}
            </button>
          </form>

          <p onClick={() => setView(view === 'login' ? 'register' : 'login')} style={styles.link}>
            {view === 'login' ? 'Nu ai cont? Creeaza unul' : 'Ai deja cont? Logheaza-te'}
          </p>
          {view === 'login' && <p onClick={() => setView('forgot-password')} style={styles.link}>Am uitat parola</p>}
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2 onClick={() => setView('home')} style={{ cursor: 'pointer', color: '#00d4ff' }}>HotelApp</h2>
        <div>
          <span style={styles.badge}>{user?.rol}</span>
          <button onClick={() => { localStorage.clear(); window.location.reload(); }} style={styles.logoutBtn}>Logout</button>
        </div>
      </header>

      <nav style={styles.nav}>
        {user.rol === 'CLIENT' && (
          <>
            <button onClick={() => { fetchHotels(); setView('hotels'); }} style={styles.navLink}>
            Hoteluri</button>
            <button onClick={fetchMyBookings} style={styles.navLink}>Rezervari</button>
          </>
        )}

        {user.rol === 'ADMIN' && (
          <button onClick={() => { setView('admin-dashboard'); fetchUsers(); }} style={{ ...styles.navLink, color: '#ffa502' }}>
          Admin Dashboard </button>
        )}

        {user.rol === 'EMPLOYEE' && (
          <button onClick={() => { setView('employee-dashboard'); fetchAllBookings(); }} style={{ ...styles.navLink, color: '#2ecc71' }}>
          Dashboard Angajat </button>
        )}
      </nav>

      {view === 'hotels' && (
        <div>
          <input type="text" placeholder="Caută hotel sau oras" style={styles.input} onChange={e => setSearchTerm(e.target.value)} />
          <div style={styles.grid}>
            {filteredHotels.map(h => (
              <div key={h.id} style={styles.hotelCard}>
                <h3>{h.nume}</h3>
                <p style={styles.textSecondary}>{h.oras} | {h.stele} Stele</p>
                <button onClick={() => fetchRooms(h)} style={styles.buttonBlue}>Vezi Camere</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'rooms' && (
        <div>
          <button onClick={() => setView('hotels')} style={styles.backBtn}>⬅ Înapoi</button>
          <div style={styles.bookingBar}>
            <label>Check-in: </label>
            <input type="date" style={styles.dateInput} onChange={e => setBookingDates({ ...bookingDates, checkIn: e.target.value })} />
            <label>Check-out: </label>
            <input type="date" style={styles.dateInput} onChange={e => setBookingDates({ ...bookingDates, checkOut: e.target.value })} />
          </div>
          <div style={styles.grid}>
            {camere.map(c => (
              <div key={c.id} style={styles.hotelCard}>
                <h4>Camera {c.numarCamera}</h4>
                <p>Tip: {c.tip} | <b>{c.pret} RON/noapte</b></p>
                <button onClick={() => handleBooking(c.id)} style={styles.buttonGreen}>Rezerva</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'my-bookings' && (
        <div style={styles.grid}>
          {myBookings.map(b => (
            <div key={b.id} style={styles.hotelCard}>
              <h4>{b.room?.hotel?.nume}</h4>
              <p>{b.dataInceput} ⮕ {b.dataSfarsit}</p>
              <p style={{ color: '#f1c40f' }}>Total: {b.pretTotal} RON</p>
              <button onClick={() => handleCancelBooking(b)} style={styles.logoutBtn}>Anuleaza Rezervarea</button>
            </div>
          ))}
        </div>
      )}

      {view === 'employee-dashboard' && (
        <div style={styles.card}>
          <h3>Gestiune Rezervari</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Client</th>
                <th>Perioada</th>
                <th>Status</th>
                <th>Actiuni</th>
              </tr>
            </thead>
            <tbody>
              {allBookings.map(b => (
                <tr key={b.id} style={{ borderBottom: '1px solid #333' }}>
                  <td>{b.user?.nume}</td>
                  <td>{b.dataInceput} / {b.dataSfarsit}</td>
                  <td style={{ fontWeight: 'bold', color: '#f1c40f' }}>
                    {b.status || 'PENDING'}
                  </td>

                  <td>
                    {(!b.status || b.status === 'PENDING') && (
                      <button onClick={() => handleStatusChange(b.id, 'VALIDATED')} style={styles.buttonBlue}>
                      Validare </button>
                    )}

                    {b.status === 'VALIDATED' && (
                      <button onClick={() => handleStatusChange(b.id, 'ACTIVE')} style={styles.buttonGreen}>
                      Check-in </button>
                    )}

                    {b.status === 'ACTIVE' && (
                      <button onClick={() => handleStatusChange(b.id, 'FINISHED')} style={styles.logoutBtn}>
                      Check-out </button>
                    )}

                    {b.status === 'FINISHED' && <span style={{ color: '#aaa' }}>Sejur Finalizat</span>}
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === 'admin-dashboard' && (
        <div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button onClick={() => { setAdminSubView('users'); fetchUsers(); }} style={styles.buttonBlue}>Utilizatori</button>

            <button onClick={() => { setAdminSubView('hotels'); fetchHotels(); }} style={styles.buttonBlue}>
            Hoteluri</button>
            <button onClick={() => setAdminSubView('rooms')} style={styles.buttonBlue}>
            Camere</button>
          </div>

          {adminSubView === 'users' && (
            <div style={styles.card}>
              <h3>Administrare Conturi</h3>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>Nume</th>
                    <th>Email</th>
                    <th>Rol</th>
                    <th>Actiuni</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>{u.nume}</td>
                      <td>{u.email}</td>
                      <td><span style={styles.badge}>{u.rol}</span></td>
                      <td>
                        <button onClick={() => handleUpdateRole(u.id)} style={{ ...styles.buttonBlue, padding: '5px 10px', marginRight: '5px', fontSize: '0.8em' }}>
                        Schimba Rol </button>

                        <button onClick={() => handleDeleteUser(u.id)} style={{ ...styles.logoutBtn, padding: '5px 10px', fontSize: '0.8em' }}>
                        Sterge </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {adminSubView === 'hotels' && (
            <div>
              <div style={styles.card}>
                <h3>Adaugă Hotel (4.17)</h3>
                <input id="hNume" placeholder="Nume" style={styles.input} />
                <input id="hOras" placeholder="Oraș" style={styles.input} />
                <input id="hStele" type="number" placeholder="Stele" style={styles.input} />
                <button onClick={handleAddHotel} style={styles.buttonGreen}>Salveaza</button>
              </div>
              <div style={styles.grid}>
                {hoteluri.map(h => <div key={h.id} style={styles.hotelCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ margin: 0 }}>{h.nume}</h4>
                      <p style={{ fontSize: '0.8em', margin: 0 }}>{h.oras} | {h.stele}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button onClick={() => handleEditHotel(h)} style={{ ...styles.buttonBlue, padding: '5px 10px' }}>
                      Editeaza </button>

                      <button
                        onClick={async () => {
                          if (window.confirm("Stergi acest hotel?")) {
                            await axios.delete(`http://localhost:8080/api/hotels/delete/${h.id}`);
                            fetchHotels();
                          }
                        }}
                        style={{ ...styles.logoutBtn, padding: '5px 10px' }}>
                        Sterge </button>
                    </div>
                  </div>
                </div>)}
              </div>
            </div>
          )}

          {adminSubView === 'rooms' && (
            <div>
              <select onChange={(e) => fetchRooms({ id: e.target.value })} style={styles.input}>
                <option>Alege hotelul pentru camere</option>
                {hoteluri.map(h => <option key={h.id} value={h.id}>{h.nume}</option>)}
              </select>
              {selectedHotel && (
                <div style={styles.card}>
                  <h3>Gestiune Camere & Tarife (4.19)</h3>
                  <input id="rNumar" placeholder="Nr. Camera" style={styles.input} />
                  <input id="rTip" placeholder="Tip" style={styles.input} />
                  <input id="rPret" type="number" placeholder="Pret" style={styles.input} />
                  <button onClick={handleAddRoom} style={styles.buttonGreen}>Adaugă Camera</button>
                  <hr />
                  {camere.map(c => (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px' }}>
                      <span>Cameră {c.numarCamera} - {c.pret} RON</span>
                      <button onClick={() => handleUpdatePrice(c.id)} style={styles.buttonBlue}>Schimba Pret</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {view === 'home' && <div style={{ textAlign: 'center', marginTop: '100px' }}><h1>Bine ai venit, {user?.nume}</h1><p></p></div>}
    </div>
  );
}

const styles = {
  container: { padding: '20px', backgroundColor: '#121212', minHeight: '100vh', color: '#fff', fontFamily: 'Segoe UI' },
  card: { background: '#1e1e1e', padding: '25px', borderRadius: '12px', border: '1px solid #333', maxWidth: '500px', margin: '20px auto' },
  header: { display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #333', paddingBottom: '10px' },
  nav: { display: 'flex', gap: '20px', margin: '20px 0' },
  navLink: { background: 'none', border: 'none', color: '#00d4ff', cursor: 'pointer', fontSize: '1.1em' },
  input: { width: '100%', padding: '12px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #444', background: '#252525', color: '#fff', boxSizing: 'border-box' },
  buttonGreen: { width: '100%', padding: '12px', backgroundColor: '#2ecc71', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  buttonBlue: { padding: '10px 20px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  logoutBtn: { backgroundColor: '#ff4757', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' },
  hotelCard: { background: '#1e1e1e', padding: '15px', borderRadius: '10px', border: '1px solid #333' },
  textPrimary: { color: '#00d4ff', textAlign: 'center' },
  textSecondary: { color: '#aaa' },
  link: { color: '#3498db', cursor: 'pointer', textAlign: 'center', marginTop: '10px' },
  badge: { backgroundColor: '#ffa502', color: '#00', padding: '5px 10px', borderRadius: '5px', fontWeight: 'bold', marginRight: '10px' },
  table: { width: '100%', borderCollapse: 'collapse', color: '#fff' },
  dateInput: { padding: '8px', background: '#252525', color: '#fff', border: '1px solid #444', marginRight: '10px' },
  bookingBar: { background: '#1e1e1e', padding: '15px', borderRadius: '8px', marginBottom: '15px' },
  backBtn: { background: '#333', color: '#fff', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer', marginBottom: '10px' }
};

export default App;