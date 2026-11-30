import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Navbar.css";

function Navbar() {
    const { cartCount } = useCart();

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">
                <img
                    src="/images/dream-fist-logo.png"
                    alt="Dream Fist Logo"
                    className="navbar-logo"
                />
                <span>DREAM FIST</span>
            </Link>

            <div className="navbar-links">
                <Link to="/" className="nav-link">Home</Link>

                <Link to="/cart" className="nav-link cart-link">
                    Cart
                    {cartCount > 0 && (
                        <span className="cart-badge">{cartCount}</span>
                    )}
                </Link>

                <Link to="/orders" className="nav-link">My Orders</Link>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/register" className="nav-link nav-link-register">Register</Link>
            </div>
        </nav>
    );
}

export default Navbar;