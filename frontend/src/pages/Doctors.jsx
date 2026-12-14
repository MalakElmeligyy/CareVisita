import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDoctors, getSpecializations } from '../api/doctors'
import { AsyncView, EmptyState } from '../components/PageState'
import { RatingSummary } from '../components/Stars'
import PageHeader from '../components/PageHeader'
import useAsync from '../utils/useAsync'
import { asList, formatMoney, specialtyIcon } from '../utils/format'

function Doctors() {
  const [searchTerm, setSearchTerm] = useState('')
  const [specialty, setSpecialty] = useState('')

  const doctorsState = useAsync(async () => asList(await getDoctors()), [])
  const specsState = useAsync(async () => asList(await getSpecializations()), [])

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return (doctorsState.data || []).filter((doctor) => {
      if (doctor.active === false) return false
      const matchesName =
        !term ||
        doctor.fullName?.toLowerCase().includes(term) ||
        doctor.specialization?.toLowerCase().includes(term)
      const matchesSpecialty = !specialty || doctor.specialization === specialty
      return matchesName && matchesSpecialty
    })
  }, [doctorsState.data, searchTerm, specialty])

  return (
    <div className="page-narrow-wide">
      <PageHeader
        title="Find the Right Doctor for You"
        subtitle="Search by doctor name or medical specialty, then book an available time."
      />

      <section className="doctors-search">
        <div className="doctor-search-input">
          <label htmlFor="doctorSearch">Search by doctor name or specialty</label>
          <input
            type="search"
            id="doctorSearch"
            placeholder="Enter a doctor's name…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="doctor-filter-input">
          <label htmlFor="specialtyFilter">Medical Specialty</label>
          <select
            id="specialtyFilter"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
          >
            <option value="">All Specialties</option>
            {(specsState.data || []).map((spec) => (
              <option key={spec.id ?? spec.specializationId ?? spec.name} value={spec.name}>
                {spec.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="doctors-results">
        <AsyncView state={doctorsState} loadingLabel="Loading doctors…">
          {() => (
            <>
              <div className="doctors-results-heading">
                <h2>Available Doctors</h2>
                <span>
                  {filtered.length} {filtered.length === 1 ? 'doctor' : 'doctors'} found
                </span>
              </div>

              {filtered.length > 0 ? (
                <div className="doctors-grid">
                  {filtered.map((doctor) => (
                    <div className="doctor-card" key={doctor.doctorId}>
                      <div className="doctor-card-icon">
                        {specialtyIcon(doctor.specialization)}
                      </div>

                      <span className="doctor-specialty">{doctor.specialization}</span>

                      <h3>{doctor.fullName}</h3>
                      <p>{doctor.bio || 'No biography added yet.'}</p>

                      <div className="doctor-meta">
                        <RatingSummary rating={doctor.averageRating} />
                        <strong>{formatMoney(doctor.consultationFee)}</strong>
                      </div>

                      <div className="doctor-card-footer">
                        <span>Consultation fee</span>
                        <Link to={`/doctors/${doctor.doctorId}`} className="btn btn-primary btn-sm">
                          View &amp; book
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon="🔍" title="No doctors found">
                  Try another name or choose a different specialty.
                </EmptyState>
              )}
            </>
          )}
        </AsyncView>
      </section>
    </div>
  )
}

export default Doctors
