import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../api/products";
import { deleteProduct } from "../api/admin";
import "./Admin.css";

function ManageProducts() {
    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState("");

    const loadProducts = () => {
        getProducts()
            .then((res) => setProducts(res.data.products))
            .catch((err) => setMessage("Failed to load products"));
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const handleDelete = (id) => {
        if (!window.confirm("Delete this product?")) return;

        deleteProduct(id)
            .then(() => {
                setMessage("Product deleted");
                loadProducts();
            })
            .catch((err) => setMessage(err.response?.data?.message || "Failed to delete"));
    };

    return (
        <div className="admin-page">
            <div className="admin-header">
                <h1 className="admin-title">Manage Products</h1>
                <Link to="/admin/add-product" className="admin-add-btn">
                    + Add Product
                </Link>
            </div>

            {message && <p className="admin-message">{message}</p>}

            <div className="admin-list">
                {products.map((product) => (
                    <div key={product._id} className="admin-row">
                        <div>
                            <p className="admin-row-title">{product.name}</p>
                            <p className="admin-row-sub">
                                Rs. {product.price} &nbsp;—&nbsp; Stock: {product.stock}
                            </p>
                        </div>
                        <div className="admin-row-actions">
                            <Link to={`/admin/edit-product/${product._id}`} className="admin-edit-link">
                                Edit
                            </Link>
                            <button className="admin-delete-btn" onClick={() => handleDelete(product._id)}>
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ManageProducts;