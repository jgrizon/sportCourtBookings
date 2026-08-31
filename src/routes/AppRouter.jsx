import { BrowserRouter, Routes, Route } from 'react-router';
import Courts from '../pages/Courts';
import Login from '../pages/Login';
import Register from '../pages/Register';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Courts />} />
        <Route path="/courts" element={<Courts />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}