import { useContext } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Layout from "../shared/Layout";
import UserContext from "../context/UserProvider";

function Profile() {
  const { user, HandleLogout } = useContext(UserContext);
  const navigate = useNavigate();

  // Direct visits to /profile while logged out go to registration.
  if (!user) return <Navigate to="/register" replace />;

  const initials = (user.name || user.email || "?")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    HandleLogout();
    navigate("/login", { replace: true });
  };

  return (
    <Layout>
      <div className="min-h-screen bg-black px-4 py-12 text-white flex items-center justify-center">
        <div className="w-full max-w-lg rounded-xl border-2 border-white bg-zinc-950 p-6 sm:p-8 shadow-lg">
          <div className="flex flex-col items-center text-center">
            {user.image ? (
              <img
                src={user.image}
                alt={user.name || "Profile"}
                className="h-24 w-24 rounded-full border-2 border-white object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-white bg-white text-2xl font-bold text-black">
                {initials}
              </div>
            )}

            <h1 className="mt-4 text-2xl font-bold tracking-wide">
              {user.name || "My Profile"}
            </h1>
            <p className="mt-1 text-sm text-gray-400">{user.email}</p>
          </div>

          <dl className="mt-8 space-y-4 border-t border-zinc-800 pt-6 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-gray-400">Name</dt>
              <dd className="font-medium text-white">{user.name || "—"}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-gray-400">Email</dt>
              <dd className="font-medium text-white">{user.email || "—"}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-gray-400">Phone</dt>
              <dd className="font-medium text-white">{user.phone || "—"}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-8 w-full rounded-md bg-white py-2.5 font-semibold text-black transition hover:bg-red-500 hover:text-white"
          >
            Log out
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default Profile;
