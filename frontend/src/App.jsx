import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "./context/CartContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Cart from "./pages/Cart";
import MyOrders from "./pages/MyOrders";

import AddProduct from "./pages/AddProduct";
import ManageProducts from "./pages/ManageProducts";
import EditProduct from "./pages/EditProduct";
import ManageOrders from "./pages/ManageOrders";
import AdminReviews from "./pages/AdminReviews";
import AdminVisitorLeads from "./pages/AdminVisitorLeads";

import ProductDetail from "./pages/ProductDetail";
import ManageCoupons from "./pages/ManageCoupons";

function App() {
    return (
        <CartProvider>
            <BrowserRouter>

                <Navbar />

                <Routes>

                    {/* CUSTOMER */}

                    <Route
                        path="/"
                        element={<Home />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/cart"
                        element={<Cart />}
                    />

                    <Route
                        path="/orders"
                        element={<MyOrders />}
                    />

                    <Route
                        path="/product/:id"
                        element={<ProductDetail />}
                    />


                    {/* ADMIN */}

                    <Route
                        path="/admin/add-product"
                        element={<AddProduct />}
                    />

                    <Route
                        path="/admin/products"
                        element={<ManageProducts />}
                    />

                    <Route
                        path="/admin/edit-product/:id"
                        element={<EditProduct />}
                    />

                    <Route
                        path="/admin/orders"
                        element={<ManageOrders />}
                    />

                    <Route
                        path="/admin/reviews"
                        element={<AdminReviews />}
                    />

                    <Route
                        path="/admin/visitors"
                        element={<AdminVisitorLeads />}
                    />

                    <Route
                        path="/admin/coupons"
                        element={<ManageCoupons />}
                    />

                </Routes>

                <Footer />

            </BrowserRouter>
        </CartProvider>
    );
}

export default App;