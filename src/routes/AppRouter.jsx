import { BrowserRouter, Routes, Route } from 'react-router';
import Menu from '../components/Menu';
import Courts from '../pages/Courts';
import Login from '../pages/Login';
import Register from '../pages/Register';
import CourtDetails from '../pages/CourtDetails';
import MyBookings from '../pages/MyBookings';
import OwnerFacilities from '../pages/OwnerFacilities'
import OwnerCourts from '../pages/OwnerCourts';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Menu />
      <Routes>
        <Route path="/" element={<Courts />} />
        <Route path="/courts" element={<Courts />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/courts/:id" element={<CourtDetails />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/owner" element={<OwnerFacilities />} />
        <Route path="/owner/facilities/:id" element={<OwnerCourts />} />
      </Routes>
    </BrowserRouter>
  );
}
