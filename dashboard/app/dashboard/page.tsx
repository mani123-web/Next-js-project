"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
interface User {
  _id: string;
  name: string;
  email: string;
}
export default function Dashboard() {
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  //  Auth check
  const checkAuth = async () => {
    const res = await fetch("/api/me");
    const data = await res.json();

    if (!data.user) {
      router.push("/");
    } else {
      setLoading(false);
    }
  };

  //  Fetch users
  const fetchUsers = async () => {
    const res = await fetch("/api/users");
    const data = await res.json();
    if (Array.isArray(data)) setUsers(data);
  };

  useEffect(() => {
    checkAuth();
    fetchUsers();
  }, []);

  //  Add user
  const addUser = async () => {
    if (!form.name || !form.email || !form.password) {
      alert("All fields required");
      return;
    }

    await fetch("/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    setForm({ name: "", email: "", password: "" });
    fetchUsers();
  };

  //  Delete
  const deleteUser = async (id: string) => {
    await fetch("/api/users", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    });

    fetchUsers();
  };

  // edit
  const startEdit = (user: User) => {
    setEditId(user._id);
    setEditName(user.name);
  };

  //Save update
  const updateUser = async () => {
    await fetch("/api/users", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: editId,
        name: editName,
      }),
    });

    setEditId(null);
    fetchUsers();
  };

  // Logout
  const logout = async () => {
    await fetch("/api/logout");
    router.push("/");
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        Checking auth...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* Header */}
      <div className="flex justify-between mb-6">
        <h1 className="text-xl font-bold">User Dashboard</h1>
        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      {/* Add User */}
      <div className="bg-white p-4 rounded shadow mb-6 flex gap-2">
        <input
          placeholder="Name"
          value={form.name}
          className="border p-2"
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />
        <input
          placeholder="Email"
          value={form.email}
          className="border p-2"
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />
        <input
          placeholder="Password"
          value={form.password}
          className="border p-2"
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />

        <button
          onClick={addUser}
          className="bg-purple-600 text-white px-4"
        >
          Add
        </button>
      </div>

      {/* Users */}
      <div className="bg-white p-4 rounded shadow">
        {users.map((u) => (
          <div
            key={u._id}
            className="flex justify-between items-center border-b py-2"
          >
            <div>
              {editId === u._id ? (
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="border p-1"
                />
              ) : (
                <p className="font-medium">{u.name}</p>
              )}
              <p className="text-sm text-gray-500">{u.email}</p>
            </div>

            <div className="flex gap-2">
              {editId === u._id ? (
                <button
                  onClick={updateUser}
                  className="text-green-600"
                >
                  Save
                </button>
              ) : (
                <button
                  onClick={() => startEdit(u)}
                  className="text-blue-600"
                >
                  Edit
                </button>
              )}

              <button
                onClick={() => deleteUser(u._id)}
                className="text-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}