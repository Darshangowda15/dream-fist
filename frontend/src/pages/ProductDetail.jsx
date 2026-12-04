import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

import {
    getProductById,
    getRelatedProducts
} from "../api/products";

import { addToCart } from "../api/cart";
import { getProductReviews } from "../api/reviews";

import { useCart } from "../context/CartContext";

import "./ProductDetail.css";


function ProductDetail() {

    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [selectedImage, setSelectedImage] = useState("");

    const [message, setMessage] = useState("");
    const [quantity, setQuantity] = useState(1);

    const { refreshCart } = useCart();
    const navigate = useNavigate();

    const mainImageScrollRef = useRef(null);


    /* =====================================================
       LOAD PRODUCT
    ===================================================== */

    useEffect(() => {

        setMessage("");
        setQuantity(1);

        // PRODUCT
        getProductById(id)
            .then((res) => {

                setProduct(res.data.product);

                const firstImage =
                    res.data.product.images &&
                    res.data.product.images.length > 0
                        ? res.data.product.images[0]
                        : "";

                setSelectedImage(firstImage);
            })
            .catch(() => {
                setMessage("Failed to load product");
            });


        // RELATED PRODUCTS
        getRelatedProducts(id)
            .then((res) => {
                setRelatedProducts(
                    res.data.relatedProducts || []
                );
            })
            .catch(() => {
                setRelatedProducts([]);
            });


        // REVIEWS
        getProductReviews(id)
            .then((res) => {
                setReviews(
                    res.data.reviews || []
                );
            })
            .catch(() => {
                setReviews([]);
            });

    }, [id]);


    /* =====================================================
       MAIN IMAGE SCROLL
    ===================================================== */

    const handleMainImageScroll = () => {

        const container = mainImageScrollRef.current;

        if (!container || !product?.images?.length) {
            return;
        }

        const imageWidth = container.clientWidth;

        if (!imageWidth) {
            return;
        }

        const index = Math.round(
            container.scrollLeft / imageWidth
        );

        const image = product.images[index];

        if (image && image !== selectedImage) {
            setSelectedImage(image);
        }
    };


    /* =====================================================
       THUMBNAIL CLICK
    ===================================================== */

    const handleThumbnailClick = (img, index) => {

        setSelectedImage(img);

        const container = mainImageScrollRef.current;

        if (container) {

            container.scrollTo({
                left: index * container.clientWidth,
                behavior: "smooth"
            });

        }
    };


    /* =====================================================
       QUANTITY
    ===================================================== */

    const handleIncrease = () => {

        setQuantity((prev) => {

            if (product && prev >= product.stock) {
                return prev;
            }

            return prev + 1;

        });

    };


    const handleDecrease = () => {

        setQuantity((prev) =>
            prev > 1 ? prev - 1 : 1
        );

    };


    /* =====================================================
       ADD TO CART
    ===================================================== */

    const handleAddToCart = async () => {

        try {

            await addToCart(id, quantity);

            setMessage(
                `✓ Added ${quantity} item(s) to cart!`
            );

            await refreshCart();

        } catch (err) {

            setMessage(
                err.response?.data?.message ||
                "Failed to add product to cart"
            );

        }

    };


    /* =====================================================
       BUY NOW
    ===================================================== */

    const handleBuyNow = async () => {

        try {

            await addToCart(id, quantity);

            await refreshCart();

            navigate("/cart");

        } catch (err) {

            setMessage(
                err.response?.data?.message ||
                "Failed to proceed"
            );

        }

    };


    /* =====================================================
       LOADING
    ===================================================== */

    if (!product) {

        return (
            <div className="product-loading">

                <p>
                    {message || "Loading product..."}
                </p>

            </div>
        );

    }


    /* =====================================================
       RATING
    ===================================================== */

    const averageRating =
        reviews.length > 0
            ? reviews.reduce(
                (sum, review) =>
                    sum + Number(review.rating),
                0
            ) / reviews.length
            : 0;

    const reviewCount = reviews.length;


    return (

        <div className="product-page">


            {/* =================================================
                PRODUCT HERO
            ================================================= */}

            <section className="product-main">


                {/* PRODUCT IMAGE */}

                <div className="product-image-section">

                    <div
                        className="main-product-image"
                        ref={mainImageScrollRef}
                        onScroll={handleMainImageScroll}
                    >

                        {product.images &&
                        product.images.length > 0 ? (

                            <div className="main-image-scroll">

                                {product.images.map(
                                    (img, index) => (

                                        <div
                                            className="main-image-slide"
                                            key={index}
                                        >

                                            <img
                                                src={img}
                                                alt={`${product.name} ${index + 1}`}
                                            />

                                        </div>

                                    )
                                )}

                            </div>

                        ) : (

                            <div className="product-no-image">
                                No Image
                            </div>

                        )}

                    </div>


                    {/* THUMBNAILS */}

                    {product.images &&
                    product.images.length > 1 && (

                        <div className="thumbnail-row">

                            {product.images.map(
                                (img, index) => (

                                    <button
                                        key={index}
                                        type="button"
                                        className={`thumbnail-item ${
                                            selectedImage === img
                                                ? "thumbnail-active"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            handleThumbnailClick(
                                                img,
                                                index
                                            )
                                        }
                                    >

                                        <img
                                            src={img}
                                            alt={`${product.name} ${index + 1}`}
                                        />

                                    </button>

                                )
                            )}

                        </div>

                    )}

                </div>


                {/* PRODUCT INFORMATION */}

                <div className="product-info">


                    <p className="product-label">
                        DREAM.FIST COLLECTION
                    </p>


                    <h1 className="product-title">
                        {product.name}
                    </h1>


                    {/* RATING */}

                    <div className="product-rating">

                        <div className="rating-stars">

                            {[1, 2, 3, 4, 5].map(
                                (star) => (

                                    <span
                                        key={star}
                                        className={
                                            star <=
                                            Math.round(
                                                averageRating
                                            )
                                                ? "star active"
                                                : "star"
                                        }
                                    >
                                        ★
                                    </span>

                                )
                            )}

                        </div>

                        <span className="rating-text">

                            {averageRating.toFixed(1)}
                            {" / 5 "}
                            ({reviewCount} reviews)

                        </span>

                    </div>


                    {/* PRICE */}

                    <div className="product-price">
                        Rs. {product.price}
                    </div>


                    {/* DESCRIPTION */}

                    <p className="product-description">
                        {product.description}
                    </p>


                    {/* STOCK */}

                    <div className="stock-info">

                        {product.stock > 0 ? (

                            <>
                                <span className="stock-dot"></span>
                                {product.stock} items available
                            </>

                        ) : (

                            <span className="out-stock">
                                Out of stock
                            </span>

                        )}

                    </div>


                    {/* DIVIDER */}

                    <div className="product-divider"></div>


                    {/* QUANTITY */}

                    <div className="quantity-section">

                        <span className="quantity-label">
                            Quantity
                        </span>

                        <div className="quantity-control">

                            <button
                                onClick={handleDecrease}
                                disabled={quantity <= 1}
                                className="quantity-button"
                            >
                                −
                            </button>

                            <span className="quantity-number">
                                {quantity}
                            </span>

                            <button
                                onClick={handleIncrease}
                                disabled={
                                    product.stock <= quantity
                                }
                                className="quantity-button"
                            >
                                +
                            </button>

                        </div>

                    </div>


                    {/* BUTTONS */}

                    <div className="product-actions">

                        <button
                            onClick={handleAddToCart}
                            disabled={product.stock <= 0}
                            className="add-cart-main"
                        >
                            ADD TO CART
                        </button>


                        <button
                            onClick={handleBuyNow}
                            disabled={product.stock <= 0}
                            className="buy-now-main"
                        >
                            BUY NOW
                        </button>

                    </div>


                    {/* MESSAGE */}

                    {message && (

                        <div className="product-message">
                            {message}
                        </div>

                    )}


                    {/* PRODUCT FEATURES */}

                    <div className="product-features">


                        <div className="feature-item">

                            <div className="feature-icon">
                                🚚
                            </div>

                            <div>
                                <h4>
                                    Free Delivery
                                </h4>

                                <p>
                                    Fast and reliable delivery.
                                </p>
                            </div>

                        </div>


                        <div className="feature-item">

                            <div className="feature-icon">
                                💵
                            </div>

                            <div>
                                <h4>
                                    COD Available
                                </h4>

                                <p>
                                    Pay when your order arrives.
                                </p>
                            </div>

                        </div>


                        <div className="feature-item">

                            <div className="feature-icon">
                                🧺
                            </div>

                            <div>
                                <h4>
                                    Easy Care
                                </h4>

                                <p>
                                    Follow recommended wash care.
                                </p>
                            </div>

                        </div>


                        <div className="feature-item">

                            <div className="feature-icon">
                                📞
                            </div>

                            <div>
                                <h4>
                                    Contact Us
                                </h4>

                                <p>
                                    9113846485
                                </p>
                            </div>

                        </div>


                    </div>

                </div>

            </section>


            {/* =================================================
                RELATED PRODUCTS
            ================================================= */}

            {relatedProducts.length > 0 && (

                <section className="related-section">

                    <div className="section-heading">

                        <p>
                            YOU MAY ALSO LIKE
                        </p>

                        <h2>
                            Related Products
                        </h2>

                    </div>


                    <div className="related-grid">

                        {relatedProducts.map((item) => (

                            <Link
                                key={item._id}
                                to={`/product/${item._id}`}
                                className="related-card"
                            >

                                <div className="related-image">

                                    {item.images &&
                                    item.images.length > 0 ? (

                                        <img
                                            src={item.images[0]}
                                            alt={item.name}
                                        />

                                    ) : (

                                        <div>
                                            No Image
                                        </div>

                                    )}

                                </div>


                                <h3>
                                    {item.name}
                                </h3>


                                <p>
                                    Rs. {item.price}
                                </p>

                            </Link>

                        ))}

                    </div>

                </section>

            )}


            {/* =================================================
                CUSTOMER REVIEWS
            ================================================= */}

            <section className="reviews-section">

                <div className="section-heading">

                    <p>
                        WHAT OUR CUSTOMERS SAY
                    </p>

                    <h2>
                        Customer Reviews
                    </h2>

                </div>


                {reviews.length === 0 ? (

                    <div className="no-reviews">

                        <p>
                            No reviews yet.
                        </p>

                        <span>
                            Be the first to review this product!
                        </span>

                    </div>

                ) : (

                    <div className="reviews-list">

                        {reviews.map((review) => (

                            <article
                                key={review._id}
                                className="review-card"
                            >

                                <div className="review-header">

                                    <div>

                                        <h3>
                                            {review.user?.name ||
                                                "Customer"}
                                        </h3>

                                        <small>
                                            {new Date(
                                                review.createdAt
                                            ).toLocaleDateString()}
                                        </small>

                                    </div>


                                    <div className="review-stars">

                                        {"★".repeat(
                                            Number(review.rating)
                                        )}

                                        <span>

                                            {"★".repeat(
                                                5 -
                                                Number(
                                                    review.rating
                                                )
                                            )}

                                        </span>

                                    </div>

                                </div>


                                {review.comment && (

                                    <p className="review-comment">
                                        {review.comment}
                                    </p>

                                )}


                                {review.image && (

                                    <img
                                        src={
    review.image.startsWith("http")
        ? review.image
        : `${import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "")}${review.image}`
}
                                        alt="Customer review"
                                        className="review-image"
                                    />

                                )}

                            </article>

                        ))}

                    </div>

                )}

            </section>

        </div>

    );
}


export default ProductDetail;