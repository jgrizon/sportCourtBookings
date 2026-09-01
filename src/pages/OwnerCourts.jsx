import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { API_URL } from '../config/api';

export default function OwnerCourts() {
  const { id } = useParams();
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [sport, setSport] = useState("");
  const [capacity, setCapacity] = useState("");
  const [pricePerHour, setPricePerHour] = useState("");
  const [isIndoor, setIsIndoor] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const loadCourts = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/courts?facilityId=${id}`);
      if (!res.ok) {
        throw new Error("failed to load courts");
      }
      const data = await res.json();
      setCourts(data.courts);
    } catch (error) {
      console.log("error loading courts: ", error);
      setError("failed to load the courts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourts();
  }, [id]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSport("");
    setCapacity("");
    setPricePerHour("");
    setIsIndoor(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    const url = editingId ? `${API_URL}/courts/${editingId}` : `${API_URL}/courts`;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method: method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ facilityId: id, name, sport, capacity, pricePerHour, isIndoor }),
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        resetForm();
        loadCourts();
      }
    } catch (err) {
      console.log("error saving court: ", err);
      setMessage("couldnt save court");
    }
  };

  const handleEdit = (court) => {
    setEditingId(court.id);
    setName(court.name);
    setSport(court.sport);
    setCapacity(court.capacity);
    setPricePerHour(court.pricePerHour);
    setIsIndoor(court.isIndoor === 1);
  };

  const handleDelete = async (courtId) => {
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/courts/${courtId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        loadCourts();
      }
    } catch (error) {
      console.log("error deleting court: ", error);
      setMessage("couldnt delete court");
    }
  };

    if (loading) {
      return (
        <main className='container mt-4'>
          <p>loading courts...</p>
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
      <Link to='/owner'>back to my facilities</Link>
      <h1 className='mt-2'>Courts</h1>
      {message && <div className='alert alert-info'>{message}</div>}

      <div className='card mb-4'>
        <div className='card-body'>
          <h5 className='card-title'>{editingId ? "edit court" : "add a court"}</h5>
          <form onSubmit={handleSubmit} className='row g-2 align-items-end'>
            <div className='col-md-3'>
              <label className='form-label'>Name</label>
              <input className='form-control' value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className='col-md-3'>
              <label className='form-label'>Sport</label>
              <input className='form-control' value={sport} onChange={(e) => setSport(e.target.value)} />
            </div>
            <div className='col-md-3'>
              <label className='form-label'>Capacity</label>
              <input type='number' min='1' className='form-control' value={capacity} onChange={(e) => setCapacity(e.target.value)} />
            </div>
            <div className='col-md-3'>
              <label className='form-label'>Price per Hour</label>
              <input type='number' min='0' step='0.01' className='form-control' value={pricePerHour} onChange={(e) => setPricePerHour(e.target.value)} />
            </div>
            <div className='col-md-2'>
              <div className='form-check'>
                <input type='checkbox' className='form-check-input' id='isIndoor' checked={isIndoor} onChange={(e) => setIsIndoor(e.target.checked)} />
                <label className='form-check-label' htmlFor='isIndoor'>Indoor</label>
              </div>
            </div>
            <div className='col-12 mt-3'>
              <button type='submit' className='btn btn-primary'>{editingId ? 'save changes' : 'add court'}</button>
              {editingId && (
                <button type='button' className='btn btn-secondary ms-2' onClick={resetForm}>Cancel</button>
              )}
            </div>
          </form>
        </div>
      </div>
      {courts.length === 0 && <p>No courts available.</p>}
      {courts.length > 0 && (
        <table className='table table-striped'>
          <thead>
            <tr>
              <th>Name</th>
              <th>Sport</th>
              <th>Capacity</th>
              <th>Price</th>
              <th>Type</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {courts.map((court) => (
              <tr key={court.id}>
                <td>{court.name}</td>
                <td>{court.sport}</td>
                <td>{court.capacity}</td>
                <td>{court.pricePerHour} EUR</td>
                <td>{court.isIndoor ? 'Indoor' : 'Outdoor'}</td>
                <td>
                  <button className='btn btn-secondary btn-sm me-2' onClick={() => handleEdit(court)}>Edit</button>
                  <button className='btn btn-danger btn-sm' onClick={() => handleDelete(court.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
