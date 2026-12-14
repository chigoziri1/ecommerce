import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { toast } from "react-toastify";
import Layout from "../shared/Layout";
import Input from "../shared/Input";
import { API_BASE } from "../config";

// Target of the reset link sent by send_password_reset_email:
//   /reset-password?uid=...&token=...
function ResetPassword() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const uid = params.get("uid");
  const token = params.get("token");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/store/password-reset-confirm/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, token, new_password: password }),
      });
      const data = await res.json().catch(() => null);

      if (res.ok) {
        setDone(true);
        toast.success(data?.message || "Password updated successfully.");
      } else {
        const message =
          data?.error || data?.new_password?.[0] || "Could not reset password.";
        setError(message);
        toast.error(message);
      }
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-xl border-2 border-white bg-zinc-950 p-6 shadow-lg sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold tracking-wide">Reset Password</h1>
            <p className="mt-1 text-sm text-gray-400">
              Choose a new password for your account.
            </p>
          </div>

          {!uid || !token ? (
            <p className="text-center text-sm text-red-400">
              This reset link is incomplete. Please request a new one.
            </p>
          ) : done ? (
            <div className="text-center">
              <p className="text-sm text-green-400">
                Your password has been updated.
              </p>
              <Link
                to="/login"
                className="mt-6 inline-block w-full rounded-md bg-white py-2.5 font-semibold text-black transition hover:bg-gray-200"
              >
                Continue to login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor="reset-password"
                  className="mb-1.5 block text-sm font-medium text-gray-200"
                >
                  New password
                </label>
                <div className="relative text-black">
                  <Input
                    id="reset-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter a new password"
                    autoComplete="new-password"
                    required
                    className="pr-10"
                    value={password}
                    setter={setPassword}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-black"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reset-password-confirm"
                  className="mb-1.5 block text-sm font-medium text-gray-200"
                >
                  Confirm new password
                </label>
                <div className="text-black">
                  <Input
                    id="reset-password-confirm"
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter the new password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    setter={setConfirmPassword}
                  />
                </div>
              </div>

              {error && <p className="text-sm text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={isSubmitting || !password || !confirmPassword}
                className="mt-2 w-full rounded-md bg-white py-2.5 font-semibold text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Updating..." : "Update password"}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-gray-400">
            Remembered it?{" "}
            <Link
              to="/login"
              className="font-semibold text-white underline underline-offset-4 hover:text-gray-300"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}

export default ResetPassword;
