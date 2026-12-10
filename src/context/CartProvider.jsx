import { useEffect, useState } from "react";
import { CartContext } from "./cartContext";
import { useAuth } from "./authContext";
import { addCartItem, deleteCartItem, getCart, updateCartItem } from "../services/cart";

export default function CartProvider({ children }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [cartSnapshot, setCartSnapshot] = useState({
    userId: null,
    cart: null,
  });
  const [cartStatus, setCartStatus] = useState({
    userId: null,
    loaded: false,
    error: "",
  });

  async function refreshCart(options = {}) {
    if (!user) return null;
    try {
      const response = await getCart(options);
      const nextCart = response?.cart || null;
      setCartSnapshot({ userId: user.id, cart: nextCart });
      setCartStatus({ userId: user.id, loaded: true, error: "" });
      return nextCart;
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setCartStatus({
          userId: user.id,
          loaded: true,
          error: requestError.message,
        });
      }
      throw requestError;
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    if (isAuthLoading || !user) return () => controller.abort();
    getCart({ signal: controller.signal })
      .then((response) => {
        setCartSnapshot({ userId: user.id, cart: response?.cart || null });
        setCartStatus({ userId: user.id, loaded: true, error: "" });
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setCartStatus({
            userId: user.id,
            loaded: true,
            error: requestError.message,
          });
        }
      });

    return () => controller.abort();
  }, [isAuthLoading, user]);

  async function addItem(productId, quantity = 1) {
    const response = await addCartItem(productId, quantity);
    await refreshCart();
    return response?.cart_item;
  }

  async function changeQuantity(cartItemId, quantity) {
    const response = await updateCartItem(cartItemId, quantity);
    await refreshCart();
    return response?.cart_item;
  }

  async function removeItem(cartItemId) {
    await deleteCartItem(cartItemId);
    await refreshCart();
  }

  const cart = cartSnapshot.userId === user?.id ? cartSnapshot.cart : null;
  const cartItems = cart?.cart_items || [];
  const statusMatchesUser = cartStatus.userId === user?.id;
  const itemCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  const value = {
    cart,
    cartItems,
    itemCount,
    isLoading:
      isAuthLoading ||
      Boolean(user && (!statusMatchesUser || !cartStatus.loaded)),
    error: statusMatchesUser ? cartStatus.error : "",
    refreshCart,
    addItem,
    changeQuantity,
    removeItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
