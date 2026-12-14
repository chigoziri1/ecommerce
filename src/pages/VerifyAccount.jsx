import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaCircleCheck, FaCircleXmark, FaSpinner } from "react-icons/fa6";
import Layout from "../shared/Layout";
import { API_BASE } from "../config";

// The link in the verification email points here:
//   /verify-account?uid=...&token=...
// It forwards the uid/token to the API, which flips is_verified on the user.
function VerifyAccount() {
  const [params] = useSearchParams();
  const uid = params.get("uid");
  const token = params.get("token");

  // Missing params are known before any request, so seed state from them
  // instead of calling setState synchronously inside the effect.
  const [status, setStatus] = useState(() =>
    uid && token ? "loading" : "error",
  );
  const [message, setMessage] = useState(() =>
    uid && token
      ? "Verifying your email address..."
      : "This verification link is incomplete. Please use the link from your email.",
  );
  const requested = useRef(false);

  useEffect(() => {
    // React StrictMode runs effects twice in development; verify only once.
    if (requested.current || !uid || !token) return;
    requested.current = true;

    const verify = async () => {
      try {
        const query = new URLSearchParams({ uid, token });
        const res = await fetch(`${API_BASE}/store/verify/?${query.toString()}`);
        const data = await res.json().catch(() => null);

        if (res.ok) {
          setStatus("success");
          setMessage(data?.message || "Account verified successfully.");
        } else {
          setStatus("error");
          setMessage(data?.error || "Invalid or expired verification link.");
        }
      } catch {
        setStatus("error");
        setMessage("Unable to reach the server. Please try again.");
      }
    };

    verify();
  }, [uid, token]);

  const icon =
    status === "success" ? (
      <FaCircleCheck className="text-5xl text-green-500" />
    ) : status === "error" ? (
      <FaCircleXmark className="text-5xl text-red-500" />
    ) : (
      <FaSpinner className="animate-spin text-5xl text-gray-400" />
    );

  return (
    <Layout>
      <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-xl border-2 border-white bg-zinc-950 p-6 text-center shadow-lg sm:p-8">
          <div className="mb-4 flex justify-center">{icon}</div>
          <h1 className="text-2xl font-bold tracking-wide">
            {status === "loading"
              ? "Verifying Account"
              : status === "success"
                ? "Email Verified"
                : "Verification Failed"}
          </h1>
          <p className="mt-2 text-sm text-gray-400">{message}</p>

          <Link
            to={status === "success" ? "/login" : "/register"}
            className="mt-6 inline-block w-full rounded-md bg-white py-2.5 font-semibold text-black transition hover:bg-gray-200"
          >
            {status === "success" ? "Continue to login" : "Back to register"}
          </Link>
        </div>
      </div>
    </Layout>
  );
}

export default VerifyAccount;
