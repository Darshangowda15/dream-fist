const Cart = require("../models/cart");
const Product = require("../models/product");

// ==========================
// GET CART
// ==========================
const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({
            user: req.user.id
        }).populate("items.product");

        if (!cart) {
            cart = await Cart.create({
                user: req.user.id,
                items: []
            });
        }

        res.status(200).json({
            cart
        });

    } catch (error) {
        console.error("Get Cart Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// ADD TO CART
// ==========================
const addToCart = async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        if (!productId) {
            return res.status(400).json({
                message: "Product ID is required"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const qty = quantity || 1;

        if (qty < 1) {
            return res.status(400).json({
                message: "Quantity must be at least 1"
            });
        }

        if (product.stock < qty) {
            return res.status(400).json({
                message: "Not enough stock"
            });
        }

        let cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            cart = await Cart.create({
                user: req.user.id,
                items: [
                    {
                        product: productId,
                        quantity: qty
                    }
                ]
            });
        } else {
            const existingItem = cart.items.find(
                item => item.product.toString() === productId
            );

            if (existingItem) {
                const newQuantity = existingItem.quantity + qty;

                if (newQuantity > product.stock) {
                    return res.status(400).json({
                        message: "Not enough stock"
                    });
                }

                existingItem.quantity = newQuantity;
            } else {
                cart.items.push({
                    product: productId,
                    quantity: qty
                });
            }

            await cart.save();
        }

        await cart.populate("items.product");

        res.status(200).json({
            message: "Product added to cart",
            cart
        });

    } catch (error) {
        console.error("Add Cart Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// REMOVE FROM CART
// ==========================
const removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;

        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        await cart.save();

        await cart.populate("items.product");

        res.status(200).json({
            message: "Product removed from cart",
            cart
        });

    } catch (error) {
        console.error("Remove Cart Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// CLEAR CART
// ==========================
const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        cart.items = [];

        await cart.save();

        res.status(200).json({
            message: "Cart cleared successfully",
            cart
        });

    } catch (error) {
        console.error("Clear Cart Error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


// ==========================
// EXPORT
// ==========================
module.exports = {
    getCart,
    addToCart,
    removeFromCart,
    clearCart
};