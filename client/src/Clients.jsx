
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:5000/api";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getClients = async () => {
    try {
      const res = await fetch(`${API}/clients`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Unable to load clients");
      }

      setClients(Array.isArray(data) ? data : data.clients || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getClients();
  }, []);

  const deleteClient = async (id) => {
    if (!window.confirm("Are you sure you want to delete this client?")) {
      return;
    }

    try {
      const res = await fetch(`${API}/clients/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setClients((previous) =>
        previous.filter((client) => client._id !== id && client.id !== id)
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredClients = clients.filter((client) =>
    `${client.name || ""} ${client.email || ""} ${client.phone || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) return <p>Loading clients...</p>;

  return (
    <div className="clients-page">
      <div className="clients-header">
        <div>
          <h1>Clients Management</h1>
          <p>Manage all your Gharkaam clients.</p>
        </div>

        <Link to="/clients/new" className="add-client-btn">
          + Add New Client
        </Link>
      </div>

      <input
        className="client-search"
        type="search"
        placeholder="Search by name, email or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {error && <p className="error-message">{error}</p>}

      <div className="clients-table-wrapper">
        <table className="clients-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredClients.map((client) => {
              const id = client._id || client.id;

              return (
                <tr key={id}>
                  <td>{client.name}</td>
                  <td>{client.phone}</td>
                  <td>{client.email || "-"}</td>
                  <td>{client.address || "-"}</td>
                  <td>
                    <div className="client-actions">
                      <Link to={`/clients/${id}/edit`}>
                        Edit
                      </Link>

                      <button onClick={() => deleteClient(id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filteredClients.length === 0 && (
              <tr>
                <td colSpan="5">
                  No clients found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p>Total Clients: {clients.length}</p>
    </div>
  );
}
