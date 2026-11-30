import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
    return (
        <footer className="site-footer">
            <div className="footer-features">
                <div className="feature-item">
                    <span className="feature-icon">✓</span>
                    <div>
                        <p className="feature-title">PREMIUM QUALITY</p>
                        <p className="feature-sub">Top notch materials</p>
                    </div>
                </div>

                <div className="feature-item">
                    <span className="feature-icon">🚚</span>
                    <div>
                        <p className="feature-title">FAST DELIVERY</p>
                        <p className="feature-sub">Delivery at your door</p>
                    </div>
                </div>

                <div className="feature-item">
                    <span className="feature-icon">🛡️</span>
                    <div>
                        <p className="feature-title">SECURE PAYMENT</p>
                        <p className="feature-sub">100% safe &amp; secure</p>
                    </div>
                </div>

                <div className="feature-item">
                    <span className="feature-icon">🎧</span>
                    <div>
                        <p className="feature-title">CUSTOMER SUPPORT</p>
                        <p className="feature-sub">We are here to help</p>
                    </div>
                </div>
            </div>

            <div className="footer-main">
                <div className="footer-brand">
                    <div className="footer-logo-row">
                        <img
                            src="/images/dream-fist-logo.png"
                            alt="Dream Fist Logo"
                            className="footer-logo"
                        />
                        <span className="footer-brand-name">DREAM FIST</span>
                    </div>
                    <p className="footer-tagline">Premium fitness &amp; lifestyle gear</p>
                    <p className="footer-tagline">Built for the ones who keep pushing.</p>
                </div>

                <div className="footer-col">
                    <h4>SHOP</h4>
                    <Link to="/">All Products</Link>
                    <Link to="/">T-Shirts</Link>
                    <Link to="/">Hoodies</Link>
                    <Link to="/">Accessories</Link>
                </div>

                <div className="footer-col">
                    <h4>HELP</h4>
                    <Link to="/orders">My Orders</Link>
                    <Link to="/">Shipping</Link>
                    <Link to="/">Returns</Link>
                    <Link to="/">FAQs</Link>
                </div>

                <div className="footer-col">
                    <h4>COMPANY</h4>
                    <Link to="/">About Us</Link>
                    <Link to="/">Contact Us</Link>
                    <Link to="/">Privacy Policy</Link>
                    <Link to="/">Terms &amp; Conditions</Link>
                </div>

                <div className="footer-col">
                    <h4>FOLLOW US</h4>
                    <div className="footer-socials">
                        <a href="#" className="social-icon" aria-label="Instagram">📷</a>
                        <a href="#" className="social-icon" aria-label="Facebook">f</a>
                        <a href="#" className="social-icon" aria-label="YouTube">▶</a>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>© 2024 DREAM.FIST. All Rights Reserved.</p>
            </div>
        </footer>
    );
}

export default Footer;