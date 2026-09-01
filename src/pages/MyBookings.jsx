import { useEffect, useState } from "react";
import { API_URL } from "../config/api";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/bookings/my`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("not logged in");
      }
      const data = await res.json();
      setBookings(data.bookings);
    } catch (err) {
      console.log("Error loading bookings: ", err)
      setError("you need to log");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/bookings/${bookingId}/cancel`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      setMessage(data.message);
      if (res.ok) {
        loadBookings();
      }
    } catch (err) {
      console.log("error cancelling booking: ", err);
      setMessage("booking couldnt be cancelled");
    }
  };
  if (loading) {
    return (
      <main className="container mt-4">
        <p>loading...</p>
      </main>
    );
  }
  if (error) {
    return (
      <main className="container mt-4">
        <div className="alert alert-danger">{error}</div>
      </main>
    );
  }
  return (
    <main className="container mt-4">
      <h1>My bookings</h1>
      {message && <div className="alert alert-info">{message}</div>}
      {bookings.length === 0 && <p>No bookings yet</p>}
      {bookings.length > 0 && (
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Court</th>
              <th>Facility</th>
              <th>From</th>
              <th>To</th>
              <th>Price</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.courtName}</td>
                <td>{booking.facilityName}, {booking.city}</td>
                <td>{booking.startTime}</td>
                <td>{booking.endTime}</td>
                <td>{booking.totalPrice} EUR</td>
                <td>{booking.status}</td>
                <td>{booking.status === "confirmed" && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleCancel(booking.id)}>Cancel</button>
                )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}