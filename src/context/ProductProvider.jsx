import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { products } from "../../data/data";
import { API_BASE } from "../config";

const ProductContext = createContext();

function ProductProvider({ children }) {
  const [Products, setProducts] = useState(products);

  const [CartItems, setCartItems] = useState(
    JSON.parse(localStorage.getItem("cartItems")) || [],
  );

  const [cartCount, setCartCount] = useState(0);
  useEffect(() => {
    console.log("cart:", CartItems);
    const total =
      CartItems?.reduce((acc, curr) => acc + (curr?.quantity || 0), 0) || 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCartCount(total);
  }, [CartItems]);

  // Login merges the guest cart into the DB cart and publishes the result.
  useEffect(() => {
    const handleCartSynced = (event) => {
      const items = Array.isArray(event.detail) ? event.detail : [];
      setCartItems(items);
      localStorage.setItem("cartItems", JSON.stringify(items));
    };

    window.addEventListener("cart:synced", handleCartSynced);
    return () => window.removeEventListener("cart:synced", handleCartSynced);
  }, []);
  const token = false;

  // The catalogue lives in Postgres now; the bundled list is only a fallback
  // for when the API is unreachable (offline development, failed cold start).
  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        const response = await fetch(`${API_BASE}/store/products/`);
        if (!response.ok) {
          throw new Error(`Product request failed (${response.status})`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("Unexpected product response");
        }

        if (!cancelled) {
          setProducts(
            data.map((product) => ({
              ...product,
              id: Number(product.id),
              // DRF serialises DecimalField as a string; the cart maths and
              // toLocaleString() formatting both expect a number.
              price: Number(product.price) || 0,
              quantity: Number(product.quantity) || 0,
            })),
          );
        }
      } catch (error) {
        console.error("Could not load products from the API:", error);
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const AddTOCart = async (prod, quantity, size) => {
    try {
      if (!token) {
        //** */1 Get the users cart
        const storedCart = JSON.parse(localStorage.getItem("cartItems")) || [];
        const resolvedSize = size || prod?.defaultSize;
        let updatedCart;

        //** */2 check if the item exist in the cart
        const existingProduct = storedCart?.find(
          (item) => parseInt(item?.id) === parseInt(prod?.id) && item?.size === resolvedSize, 
        );

        //** */3 Upadate or add new Product
        if (existingProduct) {
          // Upadate quantity or size
          updatedCart = storedCart?.map((item) =>
            Number(item?.id) === Number(existingProduct?.id)
              ? {
                  ...item,
                  quantity: existingProduct?.quantity + quantity,
                  size: resolvedSize,
                }
              : item,
          );

          toast.info("Existing item updated successfully");
        } else {
          // Add new product
          updatedCart = [
            ...storedCart,
            { ...prod, quantity: quantity, size: resolvedSize },
          ];

          toast.success("Item added to cart successfully");
      	}

        // **4 Upodating Cart state and localstorage
        console.log("update:", updatedCart);
        setCartItems(updatedCart);
        localStorage.setItem("cartItems", JSON.stringify(updatedCart));
      } else {
        console.log("Authentified");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const UpdateCart = async (prod, quantity, size) => {
    const resolvedSize = size || prod?.defaultSize;
    try {
      if (!token) {
        //1.Get users cart
        const storedCart = JSON.parse(localStorage.getItem("cartItems")) || [];
        let updatedCart;

        //2. Check prod exist in the users cart
        const existingProd = storedCart?.find(
          (item) => parseInt(item?.id) === parseInt(prod?.id),
        );

        if (existingProd) {
          // update the product
          updatedCart = storedCart?.map((item) =>
            parseInt(item?.id) === parseInt(existingProd?.id)
              ? { ...item, quantity, resolvedSize }
              : item,
          );

          toast.success("Cart updated sucessfully");
        } else {
          //Throw error
          toast.error("Product does not exist in cart!");
        }

        setCartItems(updatedCart);
        localStorage.setItem("cartItems", JSON.stringify(updatedCart));
      } else {
        console.log("User");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const DeleteCartItem = async (id) => {
    try {
      if (!token) {
        //Get users cart
        const storedCart = JSON.parse(localStorage.getItem("cartItems")) || [];
        let updatedCart;
        //2. Check prod exist in the users cart
        const existingProd = storedCart?.find(
          (item) => parseInt(item?.id) === parseInt(id),
        );
        if (existingProd) {
          // update the product
          updatedCart = storedCart?.filter(
            (item) => parseInt(item?.id) !== parseInt(id),
          );

          toast.success("Cart updated sucessfully");
        } else {
          //Throw error
          toast.error("Product does not exist in cart!");
        }

        setCartItems(updatedCart);
        localStorage.setItem("cartItems", JSON.stringify(updatedCart));
      } else {
        console.log("Authentified");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <ProductContext.Provider
      value={{
        Products,
        AddTOCart,
        cartCount,
        UpdateCart,
        CartItems,
        DeleteCartItem,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export default ProductContext;

export { ProductProvider };
