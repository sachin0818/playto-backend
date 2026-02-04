import React from "react";
import Feed from "./Feed";
import Leaderboard from "./Leaderboard";

function App() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-4xl font-bold text-center text-blue-600 mb-8">
        Playto Community
      </h1>
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1">
          <Feed />
        </div>
        <div className="w-full md:w-1/3">
          <Leaderboard />
        </div>
      </div>
    </div>
  );
}

export default App;
