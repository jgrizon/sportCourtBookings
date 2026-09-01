import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { API_URL } from '../config/api';
import BookingForm from '../components/BookingForm';

export default function CourtDetails() {
  const { id } = useParams();
  const [court, setCourt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCourt = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/courts/${id}`);
      if (!res.ok) {
        throw new Error('Failed to load court');
      }
      const data = await res.json();
      setCourt(data.court);
    } catch (error) {
      console.log("error loading court: ", error);
      setError("court not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourt();
  }, [id]);
  
  if (loading) {
    return (
      <main className="container mt-4">
        <p>Loading court...</p>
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
      <Link to='/courts'>Back to courts</Link>
      <h1 className='mt-2'>{court.name}</h1>
      <p className='text-muted'>{court.facilityName}, {court.address}, {court.city}</p>
      <div className='card mb-4'>
        <div className='card-body'>
          <p className='card-text'>
            Sport: {court.sport} <br />
            Capacity: {court.capacity} people<br />
            Price: {court.pricePerHour} EUR / hr <br />
            {court.isIndoor ? "Indoor" : "Outdoor"} <br />
            Open: {court.openingTime} to {court.closingTime}
          </p>
        </div>
      </div>
      <BookingForm court={court}/>
    </main>
  );
}