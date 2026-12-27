import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createContact,
  getContacts,
  deleteContact,
  updateContact
} from "../services/api";
import "./EmergencyContacts.css";

function EmergencyContacts() {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    relationship: ""
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
const [editingId, setEditingId] = useState(null);
  const fetchContacts = async () => {
    try {
      const response = await getContacts();
      setContacts(response.data.contacts || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load emergency contacts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await createContact(form);

      setContacts([response.data.contact, ...contacts]);

      setForm({
        name: "",
        phone: "",
        relationship: ""
      });

      setMessage("Emergency contact added successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add emergency contact."
      );
    }
  };
const handleEdit = (contact) => {
  setEditingId(contact._id);

  setForm({
    name: contact.name,
    phone: contact.phone,
    relationship: contact.relationship
  });

  setMessage("");
  setError("");
};
const handleUpdate = async (e) => {
  e.preventDefault();
  setMessage("");
  setError("");

  try {
    const response = await updateContact(editingId, form);

    setContacts(
      contacts.map((contact) =>
        contact._id === editingId
          ? response.data.contact
          : contact
      )
    );

    setEditingId(null);

    setForm({
      name: "",
      phone: "",
      relationship: ""
    });

    setMessage("Emergency contact updated successfully.");
  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Unable to update emergency contact."
    );
  }
};
  const handleDelete = async (id) => {
    try {
      await deleteContact(id);

      setContacts(contacts.filter((contact) => contact._id !== id));

      setMessage("Emergency contact deleted.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete contact."
      );
    }
  };

  return (
    <div className="contacts-page">
      <div className="contacts-header">
  <div>
    <h1>👥 Emergency Contacts</h1>
    <p>
      Add trusted people who can be contacted during an emergency.
    </p>
  </div>

  <button
    className="dashboard-button"
    onClick={() => navigate("/dashboard")}
  >
    🏠 Dashboard
  </button>
</div>

      <div className="contacts-layout">

        {/* Add Contact */}
        <div className="contact-form-card">
          <h2>➕ Add Emergency Contact</h2>

        <form onSubmit={editingId ? handleUpdate : handleSubmit}>
            <label>Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter contact name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter phone number"
              value={form.phone}
              onChange={handleChange}
              required
            />

            <label>Relationship</label>
            <select
              name="relationship"
              value={form.relationship}
              onChange={handleChange}
              required
            >
              <option value="">Select relationship</option>
              <option value="Parent">Parent</option>
              <option value="Sibling">Sibling</option>
              <option value="Friend">Friend</option>
              <option value="Relative">Relative</option>
              <option value="Partner">Partner</option>
              <option value="Other">Other</option>
            </select>

            <button type="submit">
  {editingId ? "Update Contact" : "Add Contact"}
</button>

{editingId && (
  <button
    type="button"
    className="cancel-edit"
    onClick={() => {
      setEditingId(null);
      setForm({
        name: "",
        phone: "",
        relationship: ""
      });
      setMessage("");
      setError("");
    }}
  >
    Cancel
  </button>
)}
          </form>

          {message && (
            <div className="success-message">
              ✅ {message}
            </div>
          )}

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* Contact List */}
        <div className="contact-list-card">
          <h2>🛡️ Your Trusted Contacts</h2>

          {loading ? (
            <div className="empty-contacts">
              <div>⏳</div>
              <p>Loading contacts...</p>
            </div>
          ) : contacts.length === 0 ? (
            <div className="empty-contacts">
              <div>👥</div>
              <h3>No emergency contacts yet</h3>
              <p>Add trusted people who can help you in an emergency.</p>
            </div>
          ) : (
            <div className="contacts-list">
              {contacts.map((contact) => (
                <div className="contact-card" key={contact._id}>
                  <div className="contact-avatar">
                    {contact.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="contact-info">
                    <h3>{contact.name}</h3>
                    <p>📞 {contact.phone}</p>
                    <span>{contact.relationship}</span>
                  </div>

                  <div className="contact-actions">
  <button
    className="edit-contact"
    onClick={() => handleEdit(contact)}
  >
    ✏️
  </button>

  <button
    className="delete-contact"
    onClick={() => handleDelete(contact._id)}
  >
    🗑️
  </button>
</div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default EmergencyContacts;