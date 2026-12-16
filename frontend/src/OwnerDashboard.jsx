
import { useState, useEffect } from 'react';
import './OwnerDashboard.css';

function OwnerDashboard({ user, onLogout }) {

  const [showForm, setShowForm] = useState(false);
  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);

  const [loading, setLoading] = useState(false);
  const [enquiryLoading, setEnquiryLoading] = useState(true);

  const [property, setProperty] = useState({
    title: '',
    type: '',
    location: '',
    rent: '',
    description: ''
  });

  // Get properties belonging to this owner
  async function fetchProperties() {
    try {
      const response = await fetch(
        `https://studentstay-hext.onrender.com/api/properties/owner/${user.id}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch properties');
      }

      const data = await response.json();
      setProperties(data);

    } catch (error) {
      console.error('Fetch properties error:', error);
    }
  }

  // Get enquiries received by this owner
  async function fetchEnquiries() {
    try {
      setEnquiryLoading(true);

      const response = await fetch(
        `https://studentstay-hext.onrender.com/api/enquiries/owner/${user.id}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch enquiries');
      }

      const data = await response.json();
      setEnquiries(data);

    } catch (error) {
      console.error('Fetch enquiries error:', error);
      alert('Unable to load enquiries.');
    } finally {
      setEnquiryLoading(false);
    }
  }

  // Load data when dashboard opens
  useEffect(() => {
    fetchProperties();
    fetchEnquiries();
  }, [user.id]);

  // Update property form values
  function handleChange(e) {
    setProperty({
      ...property,
      [e.target.name]: e.target.value
    });
  }

  // Add property
  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await fetch(
        `https://studentstay-hext.onrender.com/api/properties/add?ownerId=${user.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            title: property.title,
            type: property.type,
            location: property.location,
            rent: Number(property.rent),
            description: property.description
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Failed to add property!');
        return;
      }

      alert('Property added successfully!');

      setProperty({
        title: '',
        type: '',
        location: '',
        rent: '',
        description: ''
      });

      setShowForm(false);

      await fetchProperties();

    } catch (error) {
      console.error('Property error:', error);
      alert('Cannot connect to backend!');
    } finally {
      setLoading(false);
    }
  }

  // Accept or reject an enquiry
  async function updateEnquiryStatus(enquiryId, status) {
    try {
      const response = await fetch(
        `https://studentstay-hext.onrender.com/api/enquiries/${enquiryId}/status?ownerId=${user.id}&status=${status}`,
        {
          method: 'PUT'
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to update enquiry.');
        return;
      }

      alert(`Enquiry ${status.toLowerCase()} successfully!`);

      // Refresh enquiries after updating status
      await fetchEnquiries();

    } catch (error) {
      console.error('Update enquiry error:', error);
      alert('Cannot connect to backend!');
    }
  }

  // Count enquiry statuses
  const pendingCount = enquiries.filter(
    item => item.status === 'PENDING'
  ).length;

  const acceptedCount = enquiries.filter(
    item => item.status === 'ACCEPTED'
  ).length;

  return (
    <div className="owner-dashboard">

      {/* Navbar */}
      <nav className="owner-navbar">
        <h2>StudentStay 🏠</h2>

        <div>
          <span>Welcome, {user.fullName}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </nav>

      {/* Welcome */}
      <section className="owner-welcome">
        <h1>Property Owner Dashboard</h1>
        <p>
          Manage your properties and connect with students.
        </p>
      </section>

      {/* Dashboard Cards */}
      <section className="owner-stats">

        <div className="owner-card">
          <h3>🏠 My Properties</h3>
          <p>{properties.length} properties listed</p>
        </div>

        <div className="owner-card">
          <h3>📩 Student Enquiries</h3>
          <p>{enquiries.length} total enquiries</p>
          <p>{pendingCount} pending enquiries</p>
        </div>

        <div className="owner-card">
          <h3>✅ Accepted</h3>
          <p>{acceptedCount} enquiries accepted</p>
        </div>

        <div className="owner-card">
          <h3>👤 My Profile</h3>
          <p>{user.fullName}</p>
          <p>{user.email}</p>
        </div>

      </section>

      {/* Manage Properties */}
      <section className="owner-property">

        <div className="owner-property-heading">
          <h2>Manage Properties</h2>

          <button onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Close Form' : '+ Add Property'}
          </button>
        </div>

        {/* Add Property Form */}
        {showForm && (
          <form
            className="property-form"
            onSubmit={handleSubmit}
          >

            <h3>Add New Property</h3>

            <label>Property Title</label>
            <input
              type="text"
              name="title"
              placeholder="Example: Green View PG"
              value={property.title}
              onChange={handleChange}
              required
            />

            <label>Accommodation Type</label>
            <select
              name="type"
              value={property.type}
              onChange={handleChange}
              required
            >
              <option value="">Select Type</option>
              <option value="PG">PG</option>
              <option value="ROOM">Room</option>
              <option value="HOUSE">House</option>
            </select>

            <label>Location</label>
            <input
              type="text"
              name="location"
              placeholder="Enter property location"
              value={property.location}
              onChange={handleChange}
              required
            />

            <label>Monthly Rent (₹)</label>
            <input
              type="number"
              name="rent"
              placeholder="Enter monthly rent"
              min="1"
              value={property.rent}
              onChange={handleChange}
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe your property"
              value={property.description}
              onChange={handleChange}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Submit Property'}
            </button>

          </form>
        )}

        {/* Display Properties */}
        <div className="owner-property-list">

          <h2>My Listed Properties</h2>

          {properties.length === 0 ? (
            <div className="owner-empty">
              <h3>No properties added yet</h3>
              <p>Add your first property to connect with students.</p>
            </div>
          ) : (

            <div className="property-list-grid">

              {properties.map((item) => (
                <div className="owner-card" key={item.id}>

                  <h3>{item.title}</h3>

                  <p><strong>Type:</strong> {item.type}</p>

                  <p><strong>Location:</strong> {item.location}</p>

                  <p>
                    <strong>Monthly Rent:</strong> ₹{item.rent}
                  </p>

                  <p>
                    <strong>Description:</strong> {item.description}
                  </p>

                </div>
              ))}

            </div>

          )}

        </div>

      </section>

      {/* Student Enquiry Management */}
      <section className="owner-enquiries">

        <div className="owner-property-heading">
          <h2>📩 Student Enquiries</h2>

          <button onClick={fetchEnquiries}>
            Refresh Enquiries
          </button>
        </div>

        {enquiryLoading && (
          <p>Loading enquiries...</p>
        )}

        {!enquiryLoading && enquiries.length === 0 && (
          <div className="owner-empty">
            <h3>No enquiries received yet</h3>
            <p>Student enquiries will appear here.</p>
          </div>
        )}

        {!enquiryLoading && enquiries.length > 0 && (

          <div className="owner-enquiry-grid">

            {enquiries.map((item) => (

              <div className="owner-card enquiry-card" key={item.id}>

                <h3>{item.propertyTitle}</h3>

                <p>
                  <strong>Enquiry ID:</strong> {item.id}
                </p>

                <p>
                  <strong>Student Name:</strong> {item.studentName}
                </p>

                <p>
                  <strong>Email:</strong> {item.studentEmail}
                </p>

                <p>
                  <strong>Phone:</strong> {item.studentPhone || 'Not provided'}
                </p>

                <p>
                  <strong>Location:</strong> {item.propertyLocation}
                </p>

                <div className="enquiry-message">
                  <strong>Student Message:</strong>
                  <p>{item.message}</p>
                </div>

                <p>
                  <strong>Date:</strong>{' '}
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString()
                    : 'Not available'}
                </p>

                <p>
                  <strong>Status:</strong>{' '}
                  <span className={`owner-enquiry-status ${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>
                </p>

                {item.status === 'PENDING' && (
                  <div className="enquiry-actions">

                    <button
                      className="accept-button"
                      onClick={() => updateEnquiryStatus(item.id, 'ACCEPTED')}
                    >
                      Accept
                    </button>

                    <button
                      className="reject-button"
                      onClick={() => updateEnquiryStatus(item.id, 'REJECTED')}
                    >
                      Reject
                    </button>

                  </div>
                )}

              </div>

            ))}

          </div>

        )}

      </section>

      {/* Footer */}
      <footer className="owner-footer">
        <p>© 2026 StudentStay. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default OwnerDashboard;
