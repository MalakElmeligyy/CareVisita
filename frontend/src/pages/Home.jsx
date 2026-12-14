
import { Link } from 'react-router-dom'
import useAuth, { homePathForRole } from '../context/useAuth'
import '../App.css'

function App() {
  const { user } = useAuth()
  const specialties = [
    { icon: '🫀', name: 'Cardiology', description: 'Heart and cardiovascular care' },
    { icon: '🧠', name: 'Neurology', description: 'Brain and nervous system' },
    { icon: '🦴', name: 'Orthopedics', description: 'Bones, joints and muscles' },
    { icon: '👁️', name: 'Ophthalmology', description: 'Eye and vision care' },
    { icon: '🦷', name: 'Dentistry', description: 'Dental and oral health' },
    { icon: '🩺', name: 'General Medicine', description: 'Everyday healthcare' },
  ]

  return (
    <div className="app">
      {/* Navigation */}
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">✚</span>
          <span>Care<span className="brand-highlight">Vista</span></span>
        </Link>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#specialties">Specialties</a>
          <a href="#about">About Us</a>
        </nav>

        <div className="nav-actions">
          {user ? (
            <Link to={homePathForRole(user.role)} className="btn btn-primary nav-button">
              My dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="login-link">
                Log in
              </Link>

              <Link to="/register" className="btn btn-primary nav-button">
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              YOUR HEALTH, OUR PRIORITY
            </span>

            <h1>
              Better Healthcare,
              <br />
              <span>Closer to You.</span>
            </h1>

            <p className="hero-description">
              Find trusted doctors, book appointments effortlessly,
              and take control of your health journey with CareVista.
            </p>

            <div className="hero-actions">
              <Link to="/doctors" className="btn btn-primary">
                Find a Doctor <span>→</span>
              </Link>

              <a href="#about" className="btn btn-secondary">
                Learn More
              </a>
            </div>

            <div className="hero-trust">
              <span className="trust-icon">✓</span>
              <span>Simple booking. Trusted care. Better health.</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-placeholder">
              <div className="medical-symbol">✚</div>
              <p>Your Health Comes First</p>
              <span>Care you can count on.</span>
            </div>

            <div className="floating-card">
              <span className="floating-icon">♡</span>
              <div>
                <strong>Healthcare made easier</strong>
                <p>Every step of the way</p>
              </div>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section className="highlights">
          <div className="highlight-item">
            <span className="highlight-icon">📅</span>
            <div>
              <h3>Easy Booking</h3>
              <p>Schedule appointments online</p>
            </div>
          </div>

          <div className="highlight-item">
            <span className="highlight-icon">👨‍⚕️</span>
            <div>
              <h3>Trusted Doctors</h3>
              <p>Find the right specialist</p>
            </div>
          </div>

          <div className="highlight-item">
            <span className="highlight-icon">🔒</span>
            <div>
              <h3>Secure & Reliable</h3>
              <p>Your care matters to us</p>
            </div>
          </div>
        </section>

        {/* Specialties */}
        <section className="specialties-section" id="specialties">
          <div className="section-heading">
            <span className="eyebrow">OUR SPECIALTIES</span>
            <h2>Healthcare for Every Need</h2>
            <p>
              Explore medical specialties and find the care
              that's right for you.
            </p>
          </div>

          <div className="specialties-grid">
            {specialties.map((specialty) => (
              <div className="specialty-card" key={specialty.name}>
                <div className="specialty-icon">{specialty.icon}</div>
                <h3>{specialty.name}</h3>
                <p>{specialty.description}</p>

                <Link to="/doctors">
                  Explore doctors →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* About */}
        <section className="about-section" id="about">
          <div className="about-content">
            <span className="eyebrow">WHY CAREVISTA?</span>
            <h2>Making Your Healthcare Journey Simpler</h2>
            <p>
              CareVista brings patients and healthcare professionals
              together through one convenient platform. From finding
              a doctor to managing appointments, we're here to make
              healthcare easier to access.
            </p>

            <Link to={user ? homePathForRole(user.role) : '/register'} className="btn btn-primary">
              {user ? 'Go to my dashboard' : 'Join CareVista'} <span>→</span>
            </Link>
          </div>

          <div className="about-card">
            <div className="about-card-icon">✚</div>
            <h3>Your Health, One Platform</h3>
            <p>
              Search, book, and manage your clinic appointments
              in one place.
            </p>
          </div>
        </section>

        {/* Call to Action */}
        <section className="cta-section">
          <h2>Ready to Put Your Health First?</h2>
          <p>Start your healthcare journey with CareVista today.</p>

          <Link to={user ? homePathForRole(user.role) : '/register'} className="btn btn-white">
            {user ? 'My dashboard' : 'Get Started'} <span>→</span>
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <Link to="/" className="brand footer-brand">
          <span className="brand-icon">✚</span>
          <span>Care<span className="brand-highlight">Vista</span></span>
        </Link>

        <p>© 2026 CareVista. All rights reserved.</p>
        <p>Your health, our priority.</p>
      </footer>
    </div>
  )
}

export default App
