import { useState } from 'react';
import { API_URL } from '../config/api';

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        window.location.href = "/";
      } else {
        setMessage(data.message || "login failed");
      }
    } catch (error) {
      console.log("login error: ", error);
      setMessage("login failed");
    }
  };

  return (
    <main className="container mt-4" style={{ maxWidth: "400px" }}>
      <h1>Login</h1>
      <form onSubmit={handleLogin}>
        <div className='mb-3'>
          <label className='form-label'>Email</label>
          <input type='email' className='form-control' value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>

        <div className='mb-3'>
          <label className='form-label'>Password</label>
          <input type='password' className='form-control' value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>

        <button type='submit' className='btn btn-primary w-100'>Login</button>
      </form>

      {message && <div className='alert alert-danger mt-3'>{message}</div>}
    </main>
    );
}