
import { useState } from 'react';

import Register from './Register';
import Login from './Login';
import StudentDashboard from './StudentDashboard';
import OwnerDashboard from './OwnerDashboard';

import './App.css';

function App() {

  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState(null);

  // Registration page
  if (showRegister) {
    return (
      <Register
        onBack={() => setShowRegister(false)}
      />
    );
  }

  // Login page
  if (showLogin) {
    return (
      <Login
        onBack={() => setShowLogin(false)}
        onLoginSuccess={(userData) => {
          setUser(userData);
          setShowLogin(false);
        }}
      />
    );
  }

  // Student dashboard
  if (user && user.role === 'STUDENT') {
    return (
      <StudentDashboard
        user={user}
        onLogout={() => setUser(null)}
      />
    );
  }

  // Property owner dashboard
  if (user && user.role === 'OWNER') {
    return (
      <OwnerDashboard
        user={user}
        onLogout={() => setUser(null)}
      />
    );
  }

  return (
    <div className="app">

      <nav className="navbar">
        <h2>StudentStay 🏠</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>

          <button onClick={() => setShowLogin(true)}>
            Login
          </button>

          <button
            className="register"
            onClick={() => setShowRegister(true)}
          >
            Register
          </button>
        </div>
      </nav>

      <section className="hero" id="home">
        <h1>Find Your Perfect Stay</h1>

        <p>
          Discover affordable PGs, rooms and rental
          houses near your college.
        </p>
      </section>

      <section className="about" id="about">
        <h2>Welcome to StudentStay</h2>

        <p>
          We connect students with verified PG and
          rental house owners to make finding
          accommodation easier and safer.
        </p>
      </section>

      <footer id="contact">
        <p>© 2026 StudentStay. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default App;
