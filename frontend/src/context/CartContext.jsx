import { createContext, useContext, useState, useEffect } from "react";
import { getCart } from "../api/cart";

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cartCount, setCartCount] = useState(0);

    const refreshCart = () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setCartCount(0);
            return;
        }

        getCart()
            .then((res) => {
                const totalItems = res.data.cart.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                );
                setCartCount(totalItems);
            })
            .catch(() => {
                setCartCount(0);
            });
    };

    useEffect(() => {
        refreshCart();
    }, []);

    return (
        <CartContext.Provider value={{ cartCount, refreshCart }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    return useContext(CartContext);
}