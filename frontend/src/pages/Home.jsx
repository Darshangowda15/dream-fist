import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../api/products";
import { addToCart } from "../api/cart";
import { useCart } from "../context/CartContext";
import PromoBanner from "../components/PromoBanner";
import { createVisitorLead } from "../api/visitorLeads";
import "./Home.css";

function Home() {
    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState("");

    const [leadName, setLeadName] = useState("");
    const [leadMobile, setLeadMobile] = useState("");
    const [leadMessage, setLeadMessage] = useState("");
    const [leadLoading, setLeadLoading] = useState(false);

    const { refreshCart } = useCart();

    useEffect(() => {
        getProducts()
            .then((res) => setProducts(res.data.products))
            .catch((err) =>
                console.error("Failed to load products", err)
            );
    }, []);

    const handleAddToCart = (productId) => {
        addToCart(productId, 1)
            .then(() => {
                setMessage("Added to cart!");
                refreshCart();

                setTimeout(() => setMessage(""), 2500);
            })
            .catch((err) =>
                setMessage(
                    err.response?.data?.message ||
                    "Failed to add"
                )
            );
    };

    // ================= VISITOR LEAD =================

    const handleLeadSubmit = async (e) => {
        e.preventDefault();

        if (!leadMobile.trim()) {
            setLeadMessage("Please enter your mobile number.");
            return;
        }

        setLeadLoading(true);
        setLeadMessage("");

        try {
            await createVisitorLead({
                name: leadName,
                mobile: leadMobile,
                pageVisited: window.location.pathname
            });

            setLeadMessage(
                "Thank you! Our DREAM.FIST team will contact you soon."
            );

            setLeadName("");
            setLeadMobile("");
        } catch (error) {
            setLeadMessage(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLeadLoading(false);
        }
    };

    return (
        <div className="home-page">

            <PromoBanner />

            {/* ================= HERO SECTION ================= */}

            <section className="brand-hero">

                <div className="hero-logo-wrapper">
                    <img
                        src="/images/dream-fist-logo.png"
                        alt="Dream Fist Logo"
                        className="hero-logo"
                    />
                </div>

                <h1 className="brand-name">
                    DREAM.FIST
                </h1>

                <p className="brand-tagline">
                    Premium fitness &amp; lifestyle gear
                </p>

                <div className="tagline-divider"></div>

                <div className="featured-shirts">

                    <div className="featured-shirt shirt-left">
                        <img
                            src="/images/hero-tshirt-1.png"
                            alt="Hawk t-shirt"
                        />
                    </div>

                    <div className="featured-shirt shirt-center">
                        <img
                            src="/images/hero-tshirt-3.png"
                            alt="Featured t-shirt"
                        />
                    </div>

                    <div className="featured-shirt shirt-right">
                        <img
                            src="/images/hero-tshirt-2.png"
                            alt="Waves t-shirt"
                        />
                    </div>

                </div>

                <div className="hero-buttons">

                    <a
                        href="#shop-all"
                        className="hero-button hero-button-black"
                    >
                        SHOP NOW
                    </a>

                    <a
                        href="#shop-all"
                        className="hero-button hero-button-outline"
                    >
                        VIEW COLLECTION
                    </a>

                </div>

            </section>


            {/* ================= SHOP SECTION ================= */}

            <section
                className="shop-section"
                id="shop-all"
            >

                <div className="shop-heading">

                    <div className="shop-heading-row">

                        <span className="shop-heading-line"></span>

                        <h2>SHOP ALL</h2>

                        <span className="shop-heading-line"></span>

                    </div>

                    <p className="shop-description">
                        Explore the DREAM.FIST collection
                    </p>

                </div>


                {message && (
                    <div className="cart-message">
                        {message}
                    </div>
                )}


                <div className="product-grid">

                    {products.map((product) => (

                        <div
                            className="product-card"
                            key={product._id}
                        >

                            <Link
                                to={`/product/${product._id}`}
                                className="product-image-link"
                            >

                                <div className="product-card-image">

                                    {product.images &&
                                    product.images.length > 0 ? (

                                        <div className="product-image-scroll">

                                            {product.images.map(
                                                (img, index) => (

                                                    <img
                                                        key={index}
                                                        src={img}
                                                        alt={`${product.name} ${index + 1}`}
                                                    />

                                                )
                                            )}

                                        </div>

                                    ) : (

                                        <div className="no-image">
                                            No Image
                                        </div>

                                    )}

                                </div>

                            </Link>


                            <Link
                                to={`/product/${product._id}`}
                                className="product-name"
                            >
                                {product.name}
                            </Link>


                            <p className="product-description">
                                {product.description}
                            </p>


                            <div className="product-bottom">

                                <strong className="product-price">
                                    Rs. {product.price}
                                </strong>

                                <button
                                    className="add-cart-button"
                                    onClick={() =>
                                        handleAddToCart(product._id)
                                    }
                                >
                                    ADD TO CART
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            </section>


            {/* ================= GET A CALL SECTION ================= */}

            <section className="visitor-lead-section">

                <div className="visitor-lead-content">

                    <h2>
                        WANT MORE INFO?
                    </h2>

                    <p>
                        Interested in our collection?
                        Leave your mobile number and our
                        DREAM.FIST team will contact you.
                    </p>


                    <form
                        onSubmit={handleLeadSubmit}
                        className="visitor-lead-form"
                    >

                        <input
                            type="text"
                            placeholder="Your name"
                            value={leadName}
                            onChange={(e) =>
                                setLeadName(e.target.value)
                            }
                        />


                        <input
                            type="tel"
                            placeholder="Mobile number"
                            value={leadMobile}
                            onChange={(e) =>
                                setLeadMobile(e.target.value)
                            }
                            maxLength="10"
                            required
                        />


                        <button
                            type="submit"
                            disabled={leadLoading}
                        >
                            {leadLoading
                                ? "SUBMITTING..."
                                : "GET A CALL"}
                        </button>

                    </form>


                    {leadMessage && (
                        <p className="visitor-lead-message">
                            {leadMessage}
                        </p>
                    )}

                </div>

            </section>

        </div>
    );
}

export default Home;