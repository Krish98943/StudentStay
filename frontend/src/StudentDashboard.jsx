
import { useState, useEffect } from 'react';
import './StudentDashboard.css';

function StudentDashboard({ user, onLogout }) {
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');

  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [savedProperties, setSavedProperties] = useState([]);

  const [loading, setLoading] = useState(true);
  const [enquiryLoading, setEnquiryLoading] = useState(true);
  const [savedLoading, setSavedLoading] = useState(true);

  const [error, setError] = useState('');
  const [enquiryError, setEnquiryError] = useState('');
  const [savedError, setSavedError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  const [selectedProperty, setSelectedProperty] = useState(null);

  // Send Enquiry states
  const [enquiryProperty, setEnquiryProperty] = useState(null);
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [sendingEnquiry, setSendingEnquiry] = useState(false);
  const [enquiryFeedback, setEnquiryFeedback] = useState('');

  useEffect(() => {
    fetchProperties();
    fetchEnquiries();
    fetchSavedProperties();
  }, []);

  // Load all available properties
  async function fetchProperties() {
    try {
      setLoading(true);

      const response = await fetch(
        'https://studentstay-hext.onrender.com/api/properties/all'
      );

      if (!response.ok) {
        throw new Error('Unable to fetch properties');
      }

      const data = await response.json();
      setProperties(data);
    } catch (err) {
      setError('Unable to load properties.');
    } finally {
      setLoading(false);
    }
  }

  // Load enquiries sent by this student
  async function fetchEnquiries() {
    try {
      setEnquiryLoading(true);
      setEnquiryError('');

      const response = await fetch(
        `https://studentstay-hext.onrender.com/api/enquiries/student/${user.id}`
      );

      if (!response.ok) {
        throw new Error('Unable to fetch enquiries');
      }

      const data = await response.json();
      setEnquiries(data);
    } catch (err) {
      setEnquiryError('Unable to load your enquiries.');
    } finally {
      setEnquiryLoading(false);
    }
  }

  // Load saved properties
  async function fetchSavedProperties() {
    try {
      setSavedLoading(true);
      setSavedError('');

      const response = await fetch(
        `https://studentstay-hext.onrender.com/api/saved-properties/student/${user.id}`
      );

      if (!response.ok) {
        throw new Error('Unable to fetch saved properties');
      }

      const data = await response.json();
      setSavedProperties(data);
    } catch (err) {
      setSavedError('Unable to load saved properties.');
    } finally {
      setSavedLoading(false);
    }
  }

  // Save a property
  async function handleSaveProperty(propertyId) {
    try {
      setSaveMessage('');

      const response = await fetch(
        `https://studentstay-hext.onrender.com/api/saved-properties/add?studentId=${user.id}&propertyId=${propertyId}`,
        {
          method: 'POST'
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save property');
      }

      setSaveMessage('Property saved successfully!');
      await fetchSavedProperties();
    } catch (err) {
      setSaveMessage(err.message || 'Unable to save property.');
    }
  }

  // Remove a saved property
  async function handleRemoveSavedProperty(propertyId) {
    try {
      setSaveMessage('');

      const response = await fetch(
        `https://studentstay-hext.onrender.com/api/saved-properties/remove?studentId=${user.id}&propertyId=${propertyId}`,
        {
          method: 'DELETE'
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to remove property');
      }

      setSaveMessage('Property removed from saved list!');
      await fetchSavedProperties();
    } catch (err) {
      setSaveMessage(err.message || 'Unable to remove property.');
    }
  }

  // Open the Send Enquiry form
  function openEnquiryForm(property) {
    setEnquiryProperty(property);
    setEnquiryMessage('');
    setEnquiryFeedback('');
  }

  // Send enquiry to the property owner
  async function handleSendEnquiry(e) {
    e.preventDefault();

    if (!enquiryMessage.trim()) {
      setEnquiryFeedback('Please enter a message.');
      return;
    }

    try {
      setSendingEnquiry(true);
      setEnquiryFeedback('');

      const response = await fetch(
        `https://studentstay-hext.onrender.com/api/enquiries/send?studentId=${user.id}&propertyId=${enquiryProperty.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: enquiryMessage.trim()
          })
        }
      );

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(responseText || 'Unable to send enquiry.');
      }

      setEnquiryFeedback('Enquiry sent successfully!');
      setEnquiryMessage('');

      await fetchEnquiries();

      setTimeout(() => {
        setEnquiryProperty(null);
        setEnquiryFeedback('');
      }, 1200);

    } catch (err) {
      setEnquiryFeedback(
        err.message || 'Unable to send enquiry. Please try again.'
      );
    } finally {
      setSendingEnquiry(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
  }

  // Check whether a property is already saved
  function isPropertySaved(propertyId) {
    return savedProperties.some(
      (saved) => saved.propertyId === propertyId
    );
  }

  const filteredProperties = properties.filter((property) => {
    const locationMatch =
      location.trim() === '' ||
      (property.location || '')
        .toLowerCase()
        .includes(location.trim().toLowerCase());

    const typeMatch = type === '' || property.type === type;

    return locationMatch && typeMatch;
  });

  return (
    <div className="dashboard">

      {/* Navbar */}
      <nav className="dashboard-navbar">
        <h2>StudentStay 🏠</h2>

        <div className="navbar-right">
          <span>Welcome, {user.fullName}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </nav>

      {/* Welcome */}
      <section className="dashboard-welcome">
        <h1>Student Dashboard</h1>
        <p>Find a comfortable and affordable place to stay.</p>
      </section>

      {/* Search */}
      <section className="dashboard-search">
        <h2>Find Your Perfect Stay</h2>

        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Enter your preferred location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">All accommodation types</option>
            <option value="PG">PG</option>
            <option value="ROOM">Room</option>
            <option value="HOUSE">House</option>
          </select>

          <button type="submit">Search</button>

          <button
            type="button"
            className="clear-button"
            onClick={() => {
              setLocation('');
              setType('');
            }}
          >
            Clear
          </button>
        </form>
      </section>

      {/* Dashboard Options */}
      <section className="dashboard-options">

        <div className="dashboard-card option-card">
          <h3>🔍 Find Accommodation</h3>
          <p>Explore PGs, rooms and rental houses.</p>
        </div>

        <div className="dashboard-card option-card">
          <h3>❤️ Saved Properties</h3>
          <p>{savedProperties.length} properties saved.</p>
        </div>

        <div className="dashboard-card option-card">
          <h3>📩 My Enquiries</h3>
          <p>You have {enquiries.length} enquiries.</p>
        </div>

        <div className="dashboard-card option-card">
          <h3>👤 My Profile</h3>
          <p><strong>Name:</strong> {user.fullName}</p>
          <p><strong>Email:</strong> {user.email}</p>
        </div>

      </section>

      {/* Save message */}
      {saveMessage && (
        <p className="save-message">
          {saveMessage}
        </p>
      )}

      {/* Enquiry feedback */}
      {enquiryFeedback && !enquiryProperty && (
        <p className="save-message">
          {enquiryFeedback}
        </p>
      )}

      {/* Available Properties */}
      <section className="dashboard-properties">

        <h2>Available Accommodation</h2>

        {!loading && !error && (
          <p className="property-count">
            {filteredProperties.length} properties found
          </p>
        )}

        {loading && <p>Loading properties...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && filteredProperties.length === 0 && (
          <div className="empty-properties">
            <h3>No properties found</h3>
            <p>Try another location or accommodation type.</p>
          </div>
        )}

        {!loading && !error && filteredProperties.length > 0 && (
          <div className="property-list">

            {filteredProperties.map((property) => (
              <div
                className="dashboard-card property-card"
                key={property.id}
              >
                <div className="property-icon">🏠</div>

                <h3>{property.title}</h3>

                <p><strong>Type:</strong> {property.type}</p>

                <p><strong>Location:</strong> {property.location}</p>

                <h3 className="property-rent">
                  ₹{property.rent} <span>/ month</span>
                </h3>

                <button
                  className="details-button"
                  onClick={() => setSelectedProperty(property)}
                >
                  View Details
                </button>

                {/* Send Enquiry Button */}
                <button
                  className="send-enquiry-button"
                  onClick={() => openEnquiryForm(property)}
                >
                  📩 Send Enquiry
                </button>

                {isPropertySaved(property.id) ? (
                  <button
                    className="remove-saved-button"
                    onClick={() => handleRemoveSavedProperty(property.id)}
                  >
                    ❤️ Remove Saved
                  </button>
                ) : (
                  <button
                    className="save-property-button"
                    onClick={() => handleSaveProperty(property.id)}
                  >
                    🤍 Save Property
                  </button>
                )}

              </div>
            ))}

          </div>
        )}

      </section>

      {/* My Saved Properties */}
      <section className="dashboard-properties">

        <h2>❤️ My Saved Properties</h2>

        <button
          className="details-button"
          onClick={fetchSavedProperties}
          style={{ maxWidth: '180px', marginBottom: '20px' }}
        >
          Refresh Saved
        </button>

        {savedLoading && <p>Loading saved properties...</p>}

        {savedError && <p>{savedError}</p>}

        {!savedLoading &&
          !savedError &&
          savedProperties.length === 0 && (
            <div className="empty-properties">
              <h3>No saved properties yet</h3>
              <p>Click Save Property on an accommodation card.</p>
            </div>
          )}

        {!savedLoading &&
          !savedError &&
          savedProperties.length > 0 && (

            <div className="property-list">

              {savedProperties.map((saved) => (
                <div
                  className="dashboard-card property-card"
                  key={saved.savedId}
                >

                  <div className="property-icon">❤️</div>

                  <h3>{saved.title}</h3>

                  <p><strong>Type:</strong> {saved.type}</p>

                  <p><strong>Location:</strong> {saved.location}</p>

                  <h3 className="property-rent">
                    ₹{saved.rent} <span>/ month</span>
                  </h3>

                  <p>
                    <strong>Saved on:</strong>{' '}
                    {saved.savedAt
                      ? new Date(saved.savedAt).toLocaleDateString()
                      : 'Not available'}
                  </p>

                  <button
                    className="remove-saved-button"
                    onClick={() => handleRemoveSavedProperty(saved.propertyId)}
                  >
                    Remove from Saved
                  </button>

                </div>
              ))}

            </div>
          )}

      </section>

      {/* My Enquiries */}
      <section className="dashboard-properties">

        <h2>📩 My Enquiries</h2>

        <button
          className="details-button"
          onClick={fetchEnquiries}
          style={{ maxWidth: '180px', marginBottom: '20px' }}
        >
          Refresh Enquiries
        </button>

        {enquiryLoading && <p>Loading enquiries...</p>}

        {enquiryError && <p>{enquiryError}</p>}

        {!enquiryLoading &&
          !enquiryError &&
          enquiries.length === 0 && (
            <div className="empty-properties">
              <h3>No enquiries yet</h3>
              <p>Your submitted enquiries will appear here.</p>
            </div>
          )}

        {!enquiryLoading &&
          !enquiryError &&
          enquiries.length > 0 && (

            <div className="property-list">

              {enquiries.map((enquiry) => (
                <div
                  className="dashboard-card enquiry-card"
                  key={enquiry.id}
                >

                  <h3>{enquiry.propertyTitle}</h3>

                  <p>
                    <strong>Location:</strong>{' '}
                    {enquiry.propertyLocation}
                  </p>

                  <p><strong>Your Message:</strong></p>

                  <p>{enquiry.message}</p>

                  <p>
                    <strong>Enquiry ID:</strong> {enquiry.id}
                  </p>

                  <p>
                    <strong>Date:</strong>{' '}
                    {enquiry.createdAt
                      ? new Date(enquiry.createdAt).toLocaleDateString()
                      : 'Not available'}
                  </p>

                  <p>
                    <strong>Status:</strong>{' '}
                    <span className={`enquiry-status ${enquiry.status?.toLowerCase()}`}>
                      {enquiry.status}
                    </span>
                  </p>

                </div>
              ))}

            </div>
          )}

      </section>

      {/* Property Details Popup */}
      {selectedProperty && (
        <div
          className="property-modal"
          onClick={() => setSelectedProperty(null)}
        >
          <div
            className="property-modal-content"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="close-button"
              onClick={() => setSelectedProperty(null)}
            >
              ✖
            </button>

            <div className="modal-icon">🏠</div>

            <h2>{selectedProperty.title}</h2>

            <p><strong>Property ID:</strong> {selectedProperty.id}</p>

            <p><strong>Type:</strong> {selectedProperty.type}</p>

            <p><strong>Location:</strong> {selectedProperty.location}</p>

            <p><strong>Monthly Rent:</strong> ₹{selectedProperty.rent}</p>

            <div className="modal-description">
              <strong>Description</strong>
              <p>
                {selectedProperty.description ||
                  'No description available.'}
              </p>
            </div>

            <button
              className="modal-close-button"
              onClick={() => setSelectedProperty(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

      {/* Send Enquiry Popup */}
      {enquiryProperty && (
        <div
          className="property-modal"
          onClick={() => {
            if (!sendingEnquiry) {
              setEnquiryProperty(null);
              setEnquiryFeedback('');
            }
          }}
        >
          <div
            className="property-modal-content"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="close-button"
              disabled={sendingEnquiry}
              onClick={() => {
                setEnquiryProperty(null);
                setEnquiryFeedback('');
              }}
            >
              ✖
            </button>

            <div className="modal-icon">📩</div>

            <h2>Send Enquiry</h2>

            <h3>{enquiryProperty.title}</h3>

            <p>
              <strong>Location:</strong> {enquiryProperty.location}
            </p>

            <p>
              <strong>Monthly Rent:</strong> ₹{enquiryProperty.rent}
            </p>

            <form onSubmit={handleSendEnquiry}>
              <label className="enquiry-label">
                Your Message
              </label>

              <textarea
                className="enquiry-textarea"
                placeholder="Write a message to the property owner..."
                value={enquiryMessage}
                onChange={(e) => setEnquiryMessage(e.target.value)}
                rows="5"
                maxLength="1000"
                required
                disabled={sendingEnquiry}
              />

              <p className="enquiry-character-count">
                {enquiryMessage.length}/1000 characters
              </p>

              {enquiryFeedback && (
                <p className="enquiry-feedback">
                  {enquiryFeedback}
                </p>
              )}

              <button
                type="submit"
                className="send-enquiry-button"
                disabled={sendingEnquiry}
              >
                {sendingEnquiry ? 'Sending...' : 'Submit Enquiry'}
              </button>
            </form>

          </div>
        </div>
      )}

      <footer className="dashboard-footer">
        <p>© 2026 StudentStay. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default StudentDashboard;
