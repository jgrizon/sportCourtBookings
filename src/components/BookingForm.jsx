import { useEffect, useState } from 'react';
import { API_URL } from '../config/api';

export default function BookingForm({ court }) {
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [taken, setTaken] = useState([]);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState('');

  const loadAvailability = async () => {
    if (!date) {
      setTaken([]);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/bookings/court/${court.id}/availability?date=${date}`);
      const data = await res.json();
      setTaken(data.bookings);
      
    } catch (error) {
      console.log("error loading availability: ", error);
    }
  };

  useEffect(() => {
    loadAvailability();
  }, [date]);

  const handleBooking = async (event) => {
    event.preventDefault();
    setMessage('');
    setSuccess('');
    const start = `${date} ${startTime}:00`;
    const end = `${date} ${endTime}:00`;
    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ courtId: court.id, startTime: start, endTime: end }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(`Booking successful! Total is: ${data.totalPrice} EUR`);
        loadAvailability();
      } else {
        setMessage(data.message || `Booking failed (${res.status})`);
      }
    } catch (error) {
      console.log("error booking: ", error);
      setMessage('Failed to book. Please try again.');
    }
  }

  return (
    <div className='card mb-4'>
      <div className='card-body'>
        <h5 className='card-title'>Book this court</h5>
        <form onSubmit={handleBooking} className='row g-2 align-items-end'>
          <div className='col-md-4'>
            <label className='form-label'>Date</label>
            <input type='date' value={date} className='form-control' onChange={(event) => setDate(event.target.value)} />
          </div>
          <div className='col-md-3'>
            <label className='form-label'>from</label>
            <input type='time' step='3600' className='form-control' min={court.openingTime.slice(0, 5)} max={court.closingTime.slice(0, 5)} value={startTime} onChange={(event) => setStartTime(event.target.value)} />
          </div>
          <div className='col-md-3'>
            <label className='form-label'>to</label>
            <input type='time' step='3600' className='form-control' min={court.openingTime.slice(0, 5)} max={court.closingTime.slice(0, 5)} value={endTime} onChange={(event) => setEndTime(event.target.value)} />
          </div>
          <div className='col-md-2'>
            <button type='submit' className='btn btn-primary w-100'>Book</button>
          </div>
        </form>

        {message && <div className='alert alert-danger mt-3'>{message}</div>}
        {success && <div className='alert alert-success mt-3'>{success}</div>}

        {date && (
          <div className='mt-3'>
            <h6>Already booked on date {date}</h6>
            {taken.length === 0 && <p className='text-muted'>Nothing booked yet</p>}
            <ul className='list-group'>
              {taken.map((booking, index) => (
                <li key={index} className='list-group-item'>
                  {booking.startTime} - {booking.endTime}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}