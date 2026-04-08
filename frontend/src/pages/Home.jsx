import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  const stats = [
    { number: '10,000+', label: 'Registered Donors' },
    { number: '5,000+', label: 'Lives Saved' },
    { number: '8', label: 'Blood Groups' },
    { number: '24/7', label: 'Emergency Support' },
  ];

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const steps = [
    {
      icon: '01',
      title: 'Register',
      desc: 'Create a donor account with your blood group, contact details, and recovery information.'
    },
    {
      icon: '02',
      title: 'Get Verified',
      desc: 'Admins review each member before granting access to requests, donor search, and notifications.'
    },
    {
      icon: '03',
      title: 'Respond Faster',
      desc: 'Once approved, members can answer urgent requests and help nearby hospitals find matches quickly.'
    },
  ];

  const highlights = [
    'Fast donor lookup',
    'Admin approval workflow',
    'Emergency-ready dashboard',
  ];

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-orb hero-orb-a"></div>
        <div className="hero-orb hero-orb-b"></div>

        <div className="hero-grid container">
          <div className="hero-content reveal-up">
            <div className="section-kicker">Rapid donor coordination</div>
            <h1 className="hero-title">
              Turn urgent blood
              <span className="hero-highlight"> requests into responses.</span>
            </h1>
            <p className="hero-desc">
              BloodLink helps donors, admins, and care teams move from registration to
              approval to emergency action through one responsive workflow.
            </p>

            <div className="hero-pills">
              {highlights.map((item) => (
                <span className="hero-pill" key={item}>{item}</span>
              ))}
            </div>

            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
                Become a Donor
              </button>
              <button className="btn btn-outline btn-lg" onClick={() => navigate('/login')}>
                Login to Dashboard
              </button>
            </div>
          </div>

          <div className="hero-visual reveal-up">
            <div className="hero-panel glass-panel">
              <div className="hero-panel-top">
                <span className="hero-panel-chip">Live registry</span>
                <span className="hero-panel-status">Response ready</span>
              </div>

              <div className="hero-panel-grid">
                <div className="hero-metric">
                  <strong>148</strong>
                  <span>Approved donors nearby</span>
                </div>
                <div className="hero-metric">
                  <strong>12 min</strong>
                  <span>Average urgent match time</span>
                </div>
                <div className="hero-metric wide">
                  <strong>Admin review queue</strong>
                  <div className="hero-progress">
                    <span></span>
                  </div>
                </div>
              </div>

              <div className="blood-drop">
                <div className="drop-inner">BL</div>
              </div>
            </div>

            <div className="hero-rings">
              <div className="ring ring-1"></div>
              <div className="ring ring-2"></div>
              <div className="ring ring-3"></div>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat) => (
              <div className="stat-card" key={stat.label}>
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="how-section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">How it works</div>
            <h2 className="section-title">A cleaner path from signup to donation</h2>
            <p className="section-sub">Three simple steps to start helping immediately.</p>
          </div>
          <div className="steps-grid">
            {steps.map((step) => (
              <div className="step-card" key={step.title}>
                <div className="step-number">{step.icon}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="blood-section">
        <div className="container">
          <div className="section-header">
            <div className="section-kicker">Coverage</div>
            <h2 className="section-title">All eight blood groups supported</h2>
            <p className="section-sub">Search, request, and register across every major blood type.</p>
          </div>
          <div className="blood-grid">
            {bloodGroups.map((bg) => (
              <div className="blood-card" key={bg}>
                <span className="blood-icon">+</span>
                <span className="blood-type">{bg}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-box">
            <h2>Ready to save a life?</h2>
            <p>Join thousands of members already helping hospitals and families respond faster.</p>
            <div className="cta-actions">
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
                Register now
              </button>
              <button className="btn btn-ghost btn-lg" onClick={() => navigate('/login')}>
                Already a member? Login
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
