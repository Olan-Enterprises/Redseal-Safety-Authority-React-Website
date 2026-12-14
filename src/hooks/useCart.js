import { useContext, createContext } from "react";

const CartContext = createContext(null);

function useCart() {
    // Reads the nearest shared training cart.
    // Parameters: None. Returns the cart state and actions, for example { items: [], total: 0, ... }.

    return useContext(CartContext);
}

export { CartContext, useCart };
