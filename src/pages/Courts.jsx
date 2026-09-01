import { useEffect, useState } from "react";
import CourtItem from "../components/CourtItem";
import { API_URL } from "../config/api";

export default function Courts() {
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sport, setSport] = useState("");

  const loadCourts = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/courts?search=${search}&sport=${sport}`);
      if (!res.ok) {
        throw new Error("failed loading courts");
      }
      const data = await res.json();
      setCourts(data.courts);
    } catch (error) {
      console.log("Error loading the courts: ", error);
      setError("error loading courts");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadCourts();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    loadCourts();
  }

  if (loading) {
    return (
      <main className="container mt-4"><p>Loading courts...</p></main>
    );
  }
  if (error) {
    return (
      <main className="container mt-4"><p>Error: {error}</p></main>
    );
  }

  return (
    <main className="container mt-4">
      <h1>Courts</h1>
      <form onSubmit={handleSearch} className="row g-2 align-items-end mb-4">
             <div className="col-md-5">
               <label className="form-label">Search</label>
               <input
                 type="text"
                 className="form-control"
                 value={search}
                 onChange={(event) => setSearch(event.target.value)}
                 placeholder="court or facility name"
               />
             </div>
     
             <div className="col-md-4">
               <label className="form-label">Sport</label>
               <select
                 className="form-select"
                 value={sport}
                 onChange={(event) => setSport(event.target.value)}
               >
                 <option value="">All sports</option>
                 <option value="Basketball">Basketball</option>
                 <option value="Tennis">Tennis</option>
                 <option value="Volleyball">Volleyball</option>
               </select>
             </div>
     
             <div className="col-md-3">
               <button type="submit" className="btn btn-primary w-100">Search</button>
             </div>
      </form>
      {courts.length === 0 && <p>No courts found</p>}
      <div className="row">
        {courts.map((court) => <CourtItem key={court.id} court={court} />)}
      </div>
    </main>
  );
}
