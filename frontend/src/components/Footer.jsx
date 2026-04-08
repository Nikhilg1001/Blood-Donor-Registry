import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-fixed-inner">
        <div className="footer-left">
          <span className="footer-logo">BloodLink</span>
          <span className="footer-tagline">Connecting donors, saving lives.</span>
        </div>
        <div className="footer-center">
          Copyright {new Date().getFullYear()} BloodLink Donor Registry.
        </div>
        <div className="footer-right">
          Built to help urgent care teams move faster.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
