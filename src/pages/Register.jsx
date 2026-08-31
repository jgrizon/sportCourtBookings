import { useState } from "react";
import { useNavigate } from "react-router";
import { API_URL } from "../config/api";

export default function Register() {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [message, setMessage] = useState("");

  const handleRegister = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ firstName, lastName, email, phone, password, role }),
      });

      const data = await res.json();

      if (res.ok) {
        navigate("/login");
      } else {
        setMessage(data.message || "registration failed");
      }
    } catch (error) {
      console.log("registration error: ", error);
      setMessage("registration failed");
    }
  };

  return (
    <main className="container mt-4" style={{ maxWidth: "400px" }}>
      <h1>Register</h1>
      <form onSubmit={handleRegister}>
        <div className="mb-3">
          <label className="form-label">First name</label>
          <input className="form-control" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Last name</label>
          <input className="form-control" value={lastName} onChange={(event) => setLastName(event.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Phone</label>
          <input className="form-control" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input type="password" className="form-control" value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>
        <div className="mb-3">
          <button type="submit" className="btn btn-primary">Register</button>
        </div>
        <div className="mb-3">
          <label className="form-label">Account type</label>
          <select className="form-select" value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="user">I am a user</option>
            <option value="owner">I am a court owner</option>
          </select>
        </div>
      </form>
      {message && <div className="alert alert-danger mt-3">{message}</div>}
    </main>
  )
}
