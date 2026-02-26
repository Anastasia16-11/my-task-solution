import "./App.css";
import { useEffect, useState, useRef } from "react";

const API_URL = "https://dummyjson.com/users";
const LIMIT = 10;
const MIN_WIDTH = 50;

function App() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);

  const [page, setPage] = useState(1);

  const [nameFilter, setNameFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);

  const [columnWidths, setColumnWidths] = useState({
    lastName: 150,
    firstName: 150,
    maidenName: 150,
    age: 80,
    gender: 100,
    phone: 150,
    email: 200,
    country: 150,
    city: 150,
  });

  const resizingColumn = useRef(null);

  const totalPages = Math.ceil(total / LIMIT);

  // ===== FETCH WITH ERROR HANDLING =====
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const skip = (page - 1) * LIMIT;

      let url = `${API_URL}?limit=${LIMIT}&skip=${skip}`;

      if (sortField && sortOrder) {
        url += `&sortBy=${sortField}&order=${sortOrder}`;
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(
          `Ошибка сервера: ${response.status}`
        );
      }

      const data = await response.json();

      if (!data.users) {
        throw new Error("Некорректные данные от сервера");
      }

      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      setError(err.message || "Неизвестная ошибка");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [sortField, sortOrder, page]);

  // ===== SORT =====
  const handleSort = (field) => {
    setPage(1);

    if (sortField !== field) {
      setSortField(field);
      setSortOrder("asc");
      return;
    }

    if (sortOrder === "asc") {
      setSortOrder("desc");
    } else if (sortOrder === "desc") {
      setSortField(null);
      setSortOrder(null);
    } else {
      setSortOrder("asc");
    }
  };

  const getSortIndicator = (field) => {
    if (sortField !== field) return "";
    if (sortOrder === "asc") return " ▲";
    if (sortOrder === "desc") return " ▼";
    return "";
  };

  // ===== COLUMN RESIZE =====
  const startResizing = (column) => {
    resizingColumn.current = column;
  };

  const handleMouseMove = (e) => {
    if (!resizingColumn.current) return;

    setColumnWidths((prev) => {
      const newWidth = Math.max(
        MIN_WIDTH,
        prev[resizingColumn.current] + e.movementX
      );

      return {
        ...prev,
        [resizingColumn.current]: newWidth,
      };
    });
  };

  const stopResizing = () => {
    resizingColumn.current = null;
  };

  const filteredUsers = users.filter((user) => {
    const fullName =
      `${user.firstName} ${user.lastName}`.toLowerCase();

    const matchesName = fullName.includes(
      nameFilter.toLowerCase()
    );

    const matchesGender = genderFilter
      ? user.gender === genderFilter
      : true;

    const matchesCity = cityFilter
      ? user.address?.city
          ?.toLowerCase()
          .includes(cityFilter.toLowerCase())
      : true;

    return matchesName && matchesGender && matchesCity;
  });

  return (
    <div
      className="container"
      onMouseMove={handleMouseMove}
      onMouseUp={stopResizing}
    >
      <h1>Users Table</h1>

      {loading && <p>Загрузка...</p>}

      {error && (
        <div className="error">
          <p>{error}</p>
          <button onClick={fetchUsers}>
            Повторить
          </button>
        </div>
      )}

      <div className="filters">
        <input
          type="text"
          placeholder="Поиск по имени"
          value={nameFilter}
          onChange={(e) =>
            setNameFilter(e.target.value)
          }
        />

        <select
          value={genderFilter}
          onChange={(e) =>
            setGenderFilter(e.target.value)
          }
        >
          <option value="">Все полы</option>
          <option value="male">Мужской</option>
          <option value="female">Женский</option>
        </select>

        <input
          type="text"
          placeholder="Город"
          value={cityFilter}
          onChange={(e) =>
            setCityFilter(e.target.value)
          }
        />
      </div>

      <table>
        <thead>
          <tr>
            {[
              { key: "lastName", label: "Фамилия" },
              { key: "firstName", label: "Имя" },
              { key: "maidenName", label: "Отчество" },
              { key: "age", label: "Возраст" },
              { key: "gender", label: "Пол" },
              { key: "phone", label: "Телефон" },
              { key: "email", label: "Email" },
              { key: "country", label: "Страна" },
              { key: "city", label: "Город" },
            ].map((col) => (
              <th
                key={col.key}
                style={{
                  width: columnWidths[col.key],
                }}
                onClick={() =>
                  ["lastName", "firstName", "age", "gender", "phone"].includes(
                    col.key
                  )
                    ? handleSort(col.key)
                    : null
                }
              >
                {col.label}
                {getSortIndicator(col.key)}

                <div
                  className="resizer"
                  onMouseDown={() =>
                    startResizing(col.key)
                  }
                />
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((user) => (
            <tr
              key={user.id}
              onClick={() =>
                setSelectedUser(user)
              }
            >
              <td style={{ width: columnWidths.lastName }}>
                {user.lastName}
              </td>
              <td style={{ width: columnWidths.firstName }}>
                {user.firstName}
              </td>
              <td style={{ width: columnWidths.maidenName }}>
                {user.maidenName}
              </td>
              <td style={{ width: columnWidths.age }}>
                {user.age}
              </td>
              <td style={{ width: columnWidths.gender }}>
                {user.gender}
              </td>
              <td style={{ width: columnWidths.phone }}>
                {user.phone}
              </td>
              <td style={{ width: columnWidths.email }}>
                {user.email}
              </td>
              <td style={{ width: columnWidths.country }}>
                {user.address?.country}
              </td>
              <td style={{ width: columnWidths.city }}>
                {user.address?.city}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: 20, textAlign: "center" }}>
        <button
          onClick={() => setPage((p) => p - 1)}
          disabled={page === 1}
        >
          Назад
        </button>

        <span style={{ margin: "0 15px" }}>
          Страница {page} из {totalPages}
        </span>

        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={page === totalPages}
        >
          Вперёд
        </button>
      </div>

      {selectedUser && (
        <div
          className="modal-overlay"
          onClick={() =>
            setSelectedUser(null)
          }
        >
          <div
            className="modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <h2>
              {selectedUser.firstName}{" "}
              {selectedUser.lastName}
            </h2>

            <p><b>Возраст:</b> {selectedUser.age}</p>
            <p><b>Пол:</b> {selectedUser.gender}</p>
            <p><b>Email:</b> {selectedUser.email}</p>
            <p><b>Телефон:</b> {selectedUser.phone}</p>
            <p><b>Страна:</b> {selectedUser.address?.country}</p>
            <p><b>Город:</b> {selectedUser.address?.city}</p>

            <button
              onClick={() =>
                setSelectedUser(null)
              }
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;