import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { API_URL } from '../config/api';

export default function OwnerFacilities() {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [openingTime, setOpeningTime] = useState("08:00");
  const [closingTime, setClosingTime] = useState("22:00");
  const [editingId, setEditingId] = useState(null);

  const loadFacilities = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/facilities/my`, {
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error("not an owner");
      }
      const data = await res.json();
      setFacilities(data.facilities);
    } catch (err) {
      console.log(err);
      setError("You must be an owner to view your facilites");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFacilities();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setAddress("");
    setCity("");
    setOpeningTime("08:00");
    setClosingTime("22:00");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAddress("");
    const url = editingId ? `${API_URL}/facilities/${editingId}` : `${API_URL}/facilities`;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method: method,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, address, city, openingTime: `${openingTime}:00`, closingTime: `${closingTime}:00` }),
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        resetForm();
        loadFacilities();
      }
    } catch (err) {
      console.log("error saving facility: ", error);
      setMessage("Error saving facility");
    }
  };

  const handleEdit = (facility) => {
    setEditingId(facility.id);
    setName(facility.name);
    setAddress(facility.address);
    setCity(facility.city);
    setOpeningTime(facility.openingTime.slice(0, 5));
    setClosingTime(facility.closingTime.slice(0, 5));
  };

  const handleDelete = async (facilityId) => {
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/facilities/${facilityId}`, {
        method: "DELETE",
        credentials: 'include',
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        loadFacilities();
      }
    } catch (err) {
      console.log("error deleting facility: ", err);
      setMessage("Error deleting facility");
    }
  };

  if (loading) {
    return (
      <main className='container mt-4'>
        <p>Loading facilities...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className='container mt-4'>
        <div className='alert alert-danger'>{error}</div>
      </main>
    );
  }

  return (
    <main className='container mt-4'>
      <h1>My facilities</h1>
      {message && <div className='alert alert-info'>{message}</div>}
      <div className='card mb-4'>

        <div className='card-body'>
          <h5 className='card-title'>{editingId ? "Edit facility" : "Add facility"}</h5>
          <form onSubmit={handleSubmit} className='row g-2 align-items-end'>
            <div className='col-md-3'>
              <label className='form-label'>Name</label>
              <input className='form-control' value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className='col-md-2'>
              <label className='form-label'>Address</label>
              <input className='form-control' value={address} onChange={(event) => setAddress(event.target.value)} />
            </div>
            <div className='col-md-2'>
              <label className='form-label'>City</label>
              <input className='form-control' value={city} onChange={(event) => setCity(event.target.value)} />
            </div>
            <div className='col-md-2'>
              <label className='form-label'>Opening Time</label>
              <input className='form-control' type='time' step={3600} value={openingTime} onChange={(event) => setOpeningTime(event.target.value)} />
            </div>
            <div className='col-md-3'>
              <label className='form-label'>Closing Time</label>
              <input className='form-control' type='time' step={3600} value={closingTime} onChange={(event) => setClosingTime(event.target.value)} />
            </div>
            <div className='col-md-3'>
              <button type='submit' className='btn btn-primary'>{editingId ? "save changes" : "add facility"}</button>
              {editingId && (
                <button type='button' className='btn btn-secondary ms-2' onClick={resetForm}>cancel</button>
              )}
            </div>
          </form>
        </div>
      </div>

      {facilities.length === 0 && (
        <p>You have no facilities</p>
      )}

      {facilities.length > 0 && (
        <table className='table table-striped'>
          <thead>
            <tr>
              <th>Name</th>
              <th>Address</th>
              <th>City</th>
              <th>Open</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {facilities.map((facility) => (
              <tr key={facility.id}>
                <td>{facility.name}</td>
                <td>{facility.address}</td>
                <td>{facility.city}</td>
                <td>{facility.openingTime} to {facility.closingTime}</td>
                <td>
                  <Link className='btn btn-primary btn-sm me-2' to={`/owner/facilities/${facility.id}`}>Courts</Link>
                  <button className='btn btn-secondary btn-sm me-2' onClick={() => handleEdit(facility)}>Edit</button>
                  <button className='btn btn-danger btn-sm' onClick={() => handleDelete(facility.id)}>Delete</button>
                </td>
              </tr>
            ))}
            </tbody>
        </table>
      )}
    </main>
  )


}
