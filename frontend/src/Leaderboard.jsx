import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Leaderboard() {
  const [leaders, setLeaders] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:8000/api/leaderboard/").then((res) => {
      setLeaders(res.data);
    });
  }, []);

  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="font-bold text-lg mb-2">Leaderboard (Last 24h)</h2>
      <ul>
        {leaders.map((user, idx) => (
          <li key={user.username} className="flex justify-between py-1">
            <span>
              {idx + 1}. {user.username}
            </span>
            <span>{user.karma} Karma</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
