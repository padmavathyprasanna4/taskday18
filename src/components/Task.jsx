import React, { useEffect, useRef, useState } from "react";
import api, { createCancelSource, isCancel } from "../api/axiosConfig";

export default function Task() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const cancelSource = useRef(null);

  /* ======================
     GET Users
  ====================== */
  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    cancelSource.current = createCancelSource();

    try {
      const response = await api.get("/users", {
        cancelToken: cancelSource.current.token,
      });
      setUsers(response.data);
    } catch (err) {
      if (isCancel(err)) {
        setError("Request cancelled");
      } else {
        setError("Failed to fetch users");
      }
    } finally {
      setLoading(false);
    }
  };

  /* ======================
     POST User
  ====================== */
  const createUser = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/users", { name, email });
      setUsers([{ ...response.data }, ...users]);
      setName("");
      setEmail("");
    } catch {
      setError("Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  /* ======================
     PUT User
  ====================== */
  const updateUser = async (id) => {
    setLoading(true);
    try {
      await api.put(`/users/${id}`, {
        name: "Updated Name",
        email: "updated@email.com",
      });
      setUsers(
        users.map((u) =>
          u.id === id
            ? { ...u, name: "Updated Name", email: "updated@email.com" }
            : u
        )
      );
    } catch {
      setError("Failed to update user");
    } finally {
      setLoading(false);
    }
  };

  /* ======================
     DELETE User
  ====================== */
  const deleteUser = async (id) => {
    setLoading(true);
    try {
      await api.delete(`/users/${id}`);
      setUsers(users.filter((u) => u.id !== id));
    } catch {
      setError("Failed to delete user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    return () => cancelSource.current?.cancel();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Axios CRUD Example</h2>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* POST FORM */}
      <form onSubmit={createUser}>
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit">Create User</button>
      </form>

      {/* USERS LIST */}
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.name} - {user.email}
            <button onClick={() => updateUser(user.id)}>Update</button>
            <button onClick={() => deleteUser(user.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
