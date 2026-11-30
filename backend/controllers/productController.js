const Product = require("../models/product");

// ==========================
// CREATE PRODUCT
// ==========================
const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            images,
            category,
            stock
        } = req.body;

        if (!name || !description || !price || !category) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const product = await Product.create({
            name,
            description,
            price,
            images,
            category,
            stock
        });

        res.status(201).json({
            message: "Product created successfully",
            product
        });

    } catch (error) {
        console.error("Create Product Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// GET ALL PRODUCTS
// ==========================
const getProducts = async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            products
        });

    } catch (error) {
        console.error("Get Products Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// GET SINGLE PRODUCT
// ==========================
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            product
        });

    } catch (error) {
        console.error("Get Product Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// GET RELATED PRODUCTS
// ==========================
const getRelatedProducts = async (req, res) => {
    try {
        const currentProduct = await Product.findById(req.params.id);

        if (!currentProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        // Get ALL products from the same category
        // Exclude the product currently being viewed
        const relatedProducts = await Product.find({
            category: currentProduct.category,
            _id: { $ne: currentProduct._id }
        });

        res.status(200).json({
            relatedProducts
        });

    } catch (error) {
        console.error("Get Related Products Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// UPDATE PRODUCT
// ==========================
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        console.error("Update Product Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// DELETE PRODUCT
// ==========================
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        console.error("Delete Product Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// EXPORT FUNCTIONS
// ==========================
module.exports = {
    createProduct,
    getProducts,
    getProductById,
    getRelatedProducts,
    updateProduct,
    deleteProduct
};