import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById } from "../api/products";
import { updateProduct } from "../api/admin";
import "./Admin.css";

function EditProduct() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(null);
    const [imageUrls, setImageUrls] = useState([""]);
    const [message, setMessage] = useState("");

    useEffect(() => {
        getProductById(id)
            .then((res) => {
                const product = res.data.product;
                setForm(product);
                setImageUrls(
                    product.images && product.images.length > 0
                        ? product.images
                        : [""]
                );
            })
            .catch(() => setMessage("Failed to load product"));
    }, [id]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleImageUrlChange = (index, value) => {
        const updated = [...imageUrls];
        updated[index] = value;
        setImageUrls(updated);
    };

    const handleAddImageField = () => {
        setImageUrls([...imageUrls, ""]);
    };

    const handleRemoveImageField = (index) => {
        setImageUrls(imageUrls.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const images = imageUrls.map((url) => url.trim()).filter((url) => url !== "");

            await updateProduct(id, { ...form, images });

            setMessage("Product updated successfully!");
            setTimeout(() => navigate("/admin/products"), 1000);
        } catch (err) {
            setMessage(err.response?.data?.message || "Failed to update");
        }
    };

    if (!form) {
        return (
            <div className="admin-page">
                <p className="admin-message">{message || "Loading..."}</p>
            </div>
        );
    }

    return (
        <div className="admin-page">
            <h1 className="admin-title">Edit Product</h1>

            <form onSubmit={handleSubmit} className="product-form">
                <input
                    className="coupon-input"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                />
                <input
                    className="coupon-input"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                />
                <input
                    className="coupon-input"
                    name="price"
                    type="number"
                    value={form.price}
                    onChange={handleChange}
                />

                <div className="image-urls-section">
                    <label className="image-urls-label">Product Images (URLs)</label>

                    {imageUrls.map((url, index) => (
                        <div key={index} className="image-url-row">
                            <input
                                className="coupon-input"
                                placeholder={`Image URL ${index + 1}`}
                                value={url}
                                onChange={(e) => handleImageUrlChange(index, e.target.value)}
                            />
                            {imageUrls.length > 1 && (
                                <button
                                    type="button"
                                    className="admin-delete-btn"
                                    onClick={() => handleRemoveImageField(index)}
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    ))}

                    <button type="button" className="add-image-btn" onClick={handleAddImageField}>
                        + Add another image
                    </button>
                </div>

                <input
                    className="coupon-input"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                />
                <input
                    className="coupon-input"
                    name="stock"
                    type="number"
                    value={form.stock}
                    onChange={handleChange}
                />

                <button type="submit" className="admin-add-btn product-submit-btn">
                    Update Product
                </button>
            </form>

            {message && <p className="admin-message">{message}</p>}
        </div>
    );
}

export default EditProduct;