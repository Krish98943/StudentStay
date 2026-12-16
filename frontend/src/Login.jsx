
import { useState } from 'react';
import './Login.css';

function Login({ onBack, onLoginSuccess }) {

  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const response = await fetch(
        'https://studentstay-hext.onrender.com/api/users/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Login failed!');
        return;
      }

      alert('Login successful! Welcome ' + data.fullName);

      onLoginSuccess(data);

    } catch (error) {
      console.error('Login error:', error);
      alert('Cannot connect to backend!');
    }
  }

  return (
    <div className="login-container">

      <div className="login-card">

        <h1>StudentStay</h1>
        <h2>Welcome Back</h2>

        <p>Login to your account</p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button type="submit" className="login-btn">
            Login
          </button>

        </form>

        <button
          type="button"
          className="back-btn"
          onClick={onBack}
        >
          Back to Home
        </button>

      </div>

    </div>
  );
}

export default Login;
