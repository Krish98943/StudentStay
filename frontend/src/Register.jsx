
import { useState } from 'react';
import './Register.css';

function Register({ onBack }) {

  // Store registration form information
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'STUDENT'
  });

  // Update form when user types
  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  // Handle form submission
  async function handleSubmit(e) {
    e.preventDefault();

    // Check whether passwords match
    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    try {
      // Send registration data to Spring Boot backend
      const response = await fetch(
        'https://studentstay-hext.onrender.com/api/users/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            fullName: form.fullName,
            email: form.email,
            phone: form.phone,
            password: form.password,
            role: form.role
          })
        }
      );

      // Get backend response
      const data = await response.json();

      // Check registration result
      if (!response.ok) {
        alert(data.message || 'Registration failed!');
        return;
      }

      alert('Registration successful!');

      // Clear form after successful registration
      setForm({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        role: 'STUDENT'
      });

      console.log(data);

    } catch (error) {
      console.error('Registration error:', error);
      alert(
        'Backend connection failed. Please check whether Spring Boot is running.'
      );
    }
  }

  return (
    <div className="register-container">

      <div className="register-card">

        <h1>StudentStay</h1>
        <h2>Create Your Account</h2>

        <p>Join StudentStay and find your perfect stay.</p>

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>
          <input
            type="text"
            name="fullName"
            placeholder="Enter your full name"
            value={form.fullName}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter your phone number"
            value={form.phone}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Create password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />

          <label>Register As</label>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
          >
            <option value="STUDENT">Student</option>
            <option value="OWNER">Property Owner</option>
          </select>

          <button type="submit" className="register-btn">
            Create Account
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

export default Register;
