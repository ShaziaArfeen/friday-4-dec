
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const API = "http://localhost:5000/api";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
  notes: "",
};

export default function ClientForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!id) return;

    const getClient = async () => {
      try {
        const res = await fetch(`${API}/clients/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Client not found");
        }

        setForm(data.client || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    getClient();
  }, [id]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await fetch(
        id ? `${API}/clients/${id}` : `${API}/clients`,
        {
          method: id ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Unable to save client");
      }

      navigate("/clients");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading client...</p>;

  return (
    <div className="client-form-page">
      <div className="client-form-card">
        <h1>{id ? "Edit Client" : "Add New Client"}</h1>
        <p>
          {id
            ? "Update the client's information."
            : "Enter the new client's information."}
        </p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Full Name *</label>
          <input
            name="name"
            value={form.name || ""}
            onChange={handleChange}
            placeholder="Client full name"
            required
          />

          <label>Phone Number *</label>
          <input
            name="phone"
            value={form.phone || ""}
            onChange={handleChange}
            placeholder="03XXXXXXXXX"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={form.email || ""}
            onChange={handleChange}
            placeholder="client@example.com"
          />

          <label>Address</label>
          <textarea
            name="address"
            value={form.address || ""}
            onChange={handleChange}
            placeholder="Client address"
            rows="3"
          />

          <label>Notes</label>
          <textarea
            name="notes"
            value={form.notes || ""}
            onChange={handleChange}
            placeholder="Additional information..."
            rows="4"
          />

          <div className="form-buttons">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : id
                  ? "Save Changes"
                  : "Create Client"}
            </button>

            <Link to="/clients">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
