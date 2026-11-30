import { useState } from "react";
import { createProduct } from "../api/admin";
import "./Admin.css";

function AddProduct() {
    const [form, setForm] = useState({
        name: "", description: "", price: "", category: "", stock: ""
    });
    const [imageUrls, setImageUrls] = useState([""]);
    const [message, setMessage] = useState("");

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

            await createProduct({ ...form, images });

            setMessage("Product created successfully!");
            setForm({ name: "", description: "", price: "", category: "", stock: "" });
            setImageUrls([""]);
        } catch (err) {
            setMessage(err.response?.data?.message || "Failed to create product");
        }
    };

    return (
        <div className="admin-page">
            <h1 className="admin-title">Add Product</h1>

            <form onSubmit={handleSubmit} className="product-form">
                <input
                    className="coupon-input"
                    name="name"
                    placeholder="Product Name"
                    value={form.name}
                    onChange={handleChange}
                />
                <input
                    className="coupon-input"
                    name="description"
                    placeholder="Description"
                    value={form.description}
                    onChange={handleChange}
                />
                <input
                    className="coupon-input"
                    name="price"
                    type="number"
                    placeholder="Price"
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
                    placeholder="Category"
                    value={form.category}
                    onChange={handleChange}
                />
                <input
                    className="coupon-input"
                    name="stock"
                    type="number"
                    placeholder="Stock"
                    value={form.stock}
                    onChange={handleChange}
                />

                <button type="submit" className="admin-add-btn product-submit-btn">
                    Add Product
                </button>
            </form>

            {message && <p className="admin-message">{message}</p>}
        </div>
    );
}

export default AddProduct;