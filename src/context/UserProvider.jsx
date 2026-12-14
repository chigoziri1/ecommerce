import { createContext, useState } from "react";
import { toast } from "react-toastify";
import { API_BASE } from "../config";

const UserContext = createContext();

const CART_KEY = "cartItems";
const CART_SYNC_KEY = "cartSyncedFor";
const CART_SYNCED_EVENT = "cart:synced";

function getErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data === "string") return data;

  // DRF returns field errors as {field: ["message"]}; surface whichever field
  // failed instead of collapsing everything to a generic message.
  const preferred = [
    "detail",
    "error",
    "message",
    "non_field_errors",
    "email",
    "password",
    "phone",
    "username",
    "name",
    "image",
  ];

  for (const key of preferred) {
    const value = data[key];
    if (Array.isArray(value) && value.length) return String(value[0]);
    if (typeof value === "string" && value) return value;
  }

  const first = Object.values(data)
    .flat()
    .find((value) => typeof value === "string" && value);

  return first || fallback;
}

function readLocalCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

// Group by product + size so parallel requests can't race on the same row.
function buildCartPayload(cart) {
  const grouped = new Map();

  cart.forEach((item) => {
    const product = Number(item?.product ?? item?.id);
    if (!Number.isInteger(product) || product <= 0) return;

    const size = item?.size || item?.defaultSize || "L";
    const quantity = Math.max(1, Number(item?.quantity) || 1);
    const key = `${product}-${size}`;
    const existing = grouped.get(key);

    if (existing) {
      existing.quantity += quantity;
    } else {
      grouped.set(key, { product, size, quantity });
    }
  });

  return [...grouped.values()];
}

// The DB cart serializer returns product_details; flatten it to the local shape.
function toLocalCart(dbCart) {
  return (dbCart?.items || []).map((item) => {
    const product = item.product_details || {};
    return {
      ...product,
      id: item.product,
      price: Number(product.price) || 0,
      quantity: item.quantity || 1,
      size: item.size,
    };
  });
}

async function postCartItems(payloads, accessToken) {
  const requests = payloads.map((payload) =>
    fetch(`${API_BASE}/store/addCartItem/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    }).then(async (res) => {
      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        throw new Error(
          `Cart sync failed (${res.status}): ${JSON.stringify(detail)}`,
        );
      }
      return res.json();
    }),
  );

  return Promise.all(requests);
}

async function mergeLocalCart(accessToken, user) {
  const userId = String(user?.id ?? "");
  const alreadySynced = userId && localStorage.getItem(CART_SYNC_KEY) === userId;

  if (!alreadySynced) {
    const payloads = buildCartPayload(readLocalCart());
    if (payloads.length) await postCartItems(payloads, accessToken);
    if (userId) localStorage.setItem(CART_SYNC_KEY, userId);
  }

  // Read the authoritative cart back so the UI matches the database.
  const res = await fetch(`${API_BASE}/store/getcart/`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => null);
    throw new Error(
      `Could not load cart after login (${res.status}): ${JSON.stringify(detail)}`,
    );
  }

  const localCart = toLocalCart(await res.json());
  localStorage.setItem(CART_KEY, JSON.stringify(localCart));
  window.dispatchEvent(
    new CustomEvent(CART_SYNCED_EVENT, { detail: localCart }),
  );
}

function UserProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const HandleLogin = async (logdata) => {
    console.log("Making requet to backend...");
    try {
      const res = await fetch(`${API_BASE}/store/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(logdata),
      });

      const data = await res.json();

      if (res.ok) {
        console.log(data);
        if (data?.access) localStorage.setItem("accessToken", data.access);
        if (data?.refresh) localStorage.setItem("refreshToken", data.refresh);
        if (data?.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
          setUser(data.user);
        }

        // Credentials are valid at this point, so a cart problem must not
        // turn a successful login into a failed one.
        try {
          await mergeLocalCart(data.access, data.user);
          toast.success(data?.message || "Login successful");
        } catch (error) {
          console.error("Cart sync failed:", error);
          toast.error("Signed in, but your cart could not be synced.");
        }
        return true;
      } else {
        const message = getErrorMessage(data, "Invalid email or password.");
        console.log(message);
        toast.error(message);
        return false;
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to connect to the server.");
      return false;
    }
  };

  const HandleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    // Next login reloads the cart from the DB; clearing here prevents a
    // stale local copy from being merged into another account.
    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(CART_SYNC_KEY);
    window.dispatchEvent(new CustomEvent(CART_SYNCED_EVENT, { detail: [] }));
    setUser(null);
    toast.info("Logged out");
  };

  const HandleRegister = async (formdata) => {
    console.log("Making requet to backend...");

    try {
      const res = await fetch(`${API_BASE}/store/register/`, {
        method: "POST",
        body: formdata,
      });

      const data = await res.json();

      if (res.ok) {
        console.log(data);
        toast.success(data.message);
        return true;
      } else {
        const message = getErrorMessage(data, "Registration failed.");
        console.log(message);
        toast.error(message);
        return false;
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to connect to the server.");
      return false;
    }
  };

  const HandleResendVerification = async (email) => {
    try {
      const res = await fetch(`${API_BASE}/store/resend-verification/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        toast.success(data?.message || "Verification email sent.");
        return true;
      }

      toast.error(
        getErrorMessage(data, "Could not resend the verification email."),
      );
      return false;
    } catch {
      toast.error("Unable to connect to the server.");
      return false;
    }
  };

  return (
    <UserContext.Provider
      value={{ user, HandleRegister, HandleResendVerification, HandleLogin, HandleLogout }}
    >
      {children}
    </UserContext.Provider>
  );
}

export default UserContext;

export { UserProvider };
