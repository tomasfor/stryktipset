import React, { useState } from "react";

const matches = [
  { "id": 1, "home": "AFC Bournemouth", "away": "Fulham", "date": "2025-10-03", "time": "20:00" },
  { "id": 2, "home": "Leeds United", "away": "Tottenham Hotspur", "date": "2025-10-04", "time": "13:30" },
  { "id": 3, "home": "Arsenal", "away": "West Ham United", "date": "2025-10-04", "time": "16:00" },
  { "id": 4, "home": "Manchester United", "away": "Sunderland", "date": "2025-10-04", "time": "16:00" },
  { "id": 5, "home": "Chelsea", "away": "Liverpool", "date": "2025-10-04", "time": "18:30" },
  { "id": 6, "home": "Aston Villa", "away": "Burnley", "date": "2025-10-05", "time": "15:00" },
  { "id": 7, "home": "Everton", "away": "Crystal Palace", "date": "2025-10-05", "time": "15:00" },
  { "id": 8, "home": "Newcastle United", "away": "Nottingham Forest", "date": "2025-10-05", "time": "15:00" },
  { "id": 9, "home": "Wolves", "away": "Brighton & Hove Albion", "date": "2025-10-05", "time": "15:00" },
  { "id": 10, "home": "Brentford", "away": "Manchester City", "date": "2025-10-05", "time": "17:30" },
  { "id": 11, "home": "Chelsea", "away": "Sunderland", "date": "2025-10-18", "time": "13:30" },
  { "id": 12, "home": "Newcastle United", "away": "Brighton & Hove Albion", "date": "2025-10-18", "time": "16:00" },
  { "id": 13, "home": "Leeds United", "away": "Burnley", "date": "2025-10-18", "time": "16:00" },
  { "id": 14, "home": "AFC Bournemouth", "away": "Crystal Palace", "date": "2025-10-18", "time": "16:00" },
  { "id": 15, "home": "Everton", "away": "Manchester City", "date": "2025-10-18", "time": "16:00" },
  { "id": 16, "home": "Wolves", "away": "Sunderland", "date": "2025-10-18", "time": "16:00" },
  { "id": 17, "home": "Arsenal", "away": "Fulham", "date": "2025-10-18", "time": "18:30" },
  { "id": 18, "home": "Aston Villa", "away": "Tottenham Hotspur", "date": "2025-10-19", "time": "15:00" },
  { "id": 19, "home": "Manchester United", "away": "Liverpool", "date": "2025-10-19", "time": "17:30" }
];

const persons = ["Guy", "Arne", "Tomas"];

export default function App() {
  const [bets, setBets] = useState({});
  const [extraBets, setExtraBets] = useState({});

  const handleBet = (matchId, personIndex, choice) => {
    setBets((prev) => ({
      ...prev,
      [matchId]: {
        ...prev[matchId],
        [personIndex]: prev[matchId]?.[personIndex] === choice ? null : choice,
      },
    }));
  };

  // Updated: allow multiple extra bets
  const handleExtraBet = (matchId, choice) => {
    setExtraBets((prev) => {
      const current = prev[matchId] || [];
      const updated = current.includes(choice)
        ? current.filter(c => c !== choice)
        : [...current, choice];
      return { ...prev, [matchId]: updated };
    });
  };

  const isChosen = (matchId, choice) => {
    if (!bets[matchId]) return false;
    return Object.values(bets[matchId]).includes(choice);
  };

  const isChosen_new = (matchId, choice) => {
    if (isChosen(matchId, choice)) return { backgroundColor: "#2f855a", color: "white", fontWeight: "bold" };
    if ((extraBets[matchId] || []).includes(choice)) return { backgroundColor: "blue", color: "white", fontWeight: "normal" };
    return { backgroundColor: "white", color: "black", fontWeight: "normal" };
  };

  const calc_cost = () => {
    let totalCost = 1;
    matches.forEach((match) => {
      const matchBets = bets[match.id] || {};
      const extra = extraBets[match.id] || [];
      const selections = [...Object.values(matchBets).filter(Boolean), ...extra];
      const uniqueSelections = [...new Set(selections)];
      const numSelections = uniqueSelections.length;
      if (numSelections === 1) totalCost *= 1;
      else if (numSelections === 2) totalCost *= 2;
      else if (numSelections >= 3) totalCost *= 3;
    });
    return totalCost;
  };

  const buttonStyle = {
    minWidth: "60px",
    margin: "2px",
    padding: "10px",
    fontSize: "18px",
    fontWeight: "bold",
    borderRadius: "8px",
    border: "2px solid #276749",
    cursor: "pointer",
    transition: "all 0.2s",
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1 style={{ fontSize: "32px", marginBottom: "20px", textAlign: "center" }}>
        Matchschema, Cost: {calc_cost()}
      </h1>

      {matches.map((match) => (
        <div key={match.id} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", padding: "20px", marginBottom: "20px", border: "2px solid #ccc", borderRadius: "16px", textAlign: "center", alignItems: "center" }}>
          <div style={{ gridColumn: "1 / -1", fontSize: "20px", marginBottom: "15px", fontWeight: "bold" }}>
            {match.home} – {match.away}, {match.time}
          </div>

          {/* Extra bets buttons */}
          {["1", "X", "2"].map((choice) => (
            <button key={choice} onClick={() => handleExtraBet(match.id, choice)} style={{ ...buttonStyle, ...isChosen_new(match.id, choice) }}>
              {choice}
            </button>
          ))}
        </div>
      ))}

      {matches.map((match) => (
        <div key={match.id} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", padding: "20px", marginBottom: "20px", border: "2px solid #ccc", borderRadius: "16px", textAlign: "center", alignItems: "center" }}>
          <div style={{ gridColumn: "1 / -1", fontSize: "20px", marginBottom: "15px", fontWeight: "bold" }}>
            {match.home} – {match.away}, {match.time}
          </div>

          {/* Person bets */}
          {persons.map((person, personIndex) => (
            <div key={personIndex}>
              <div style={{ marginBottom: "5px", fontWeight: "bold" }}>{person}</div>
              {["1", "X", "2"].map((choice) => (
                <button key={choice} onClick={() => handleBet(match.id, personIndex, choice)} style={{
                  ...buttonStyle,
                  backgroundColor: bets[match.id]?.[personIndex] === choice ? "#2f855a" : "white",
                  color: bets[match.id]?.[personIndex] === choice ? "white" : "black",
                  fontWeight: bets[match.id]?.[personIndex] === choice ? "bold" : "normal"
                }}>
                  {choice}
                </button>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
