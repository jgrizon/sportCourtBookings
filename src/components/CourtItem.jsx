import { Link } from "react-router";

export default function CourtItem({ court }) {
  return (
    <div className="col-md-4 mb-3">
      <div className="card h-100">
        <div className="card-body">
          <h5 className="card-title">{court.name}</h5>
          <h6 className="card-subtitle mb-2 text-muted">{court.facilityName}, {court.city}</h6>
          <p className="card-text">
            Sport: {court.sport} <br />
            Capacity: {court.capacity} <br />
            Price: {court.pricePerHour} Eur/hr <br />
            {court.isIndoor ? "Indoor" : "Outdoor"}
          </p>
          <Link className="btn btn-primary" to={`/courts/${court.id}`}>Details</Link>
        </div>
      </div>
    </div>
  )
}