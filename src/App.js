import React, { useCallback, useState } from "react";
import { useEffect } from "react";

import { apiClient } from "./amplify";
import { createBet, updateBet, deleteBet } from "./graphql/mutations";
import { listBets, listMatches } from "./graphql/queries";

const API = apiClient ?? {
  graphql: () => Promise.reject(
    new Error("Amplify backend is not configured. Run npm run sandbox.")
  ),
};

const persons = ["Guy", "Arne", "Tomas"];
const personse_extended = [...persons, "Extra1", "Extra2", "Extra3"];
let EXTRA_BET_INDEX = persons.length

const getCurrentWeekNumber = () => {
  const now = new Date();
  const oneJan = new Date(now.getFullYear(), 0, 1);
  const numberOfDays = Math.floor((now - oneJan) / (24 * 60 * 60 * 1000));
  return Math.ceil((now.getDay() + 1 + numberOfDays) / 7);
};

const getGraphqlErrorMessage = (error) => {
  if (Array.isArray(error?.errors)) {
    const messages = error.errors
      .map(({ errorType, message }) => [errorType, message].filter(Boolean).join(": "))
      .filter(Boolean);
    if (messages.length > 0) return messages.join("; ");
  }
  return error instanceof Error ? error.message : "Okänt fel från GraphQL API.";
};

export default function App() {
  const [bets, setBets] = useState({});
  const [matches, setMatches] = useState([]);
  const [weeks, setWeeks] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [loadError, setLoadError] = useState(null);

  // Hämtar matcher för vald vecka
  const fetchMatches = async (weekObj) => {
    if (!weekObj) return;
    try {
      const res = await API.graphql({
        query: listMatches,
        variables: {
          filter: {
            season: { eq: weekObj.season },
            week: { eq: weekObj.week },
          },
        },
      });
      setMatches(res.data.listMatches.items);
    } catch (error) {
      console.error("Error fetching matches:", error);
      setLoadError(`Kunde inte hämta matcher: ${getGraphqlErrorMessage(error)}`);
    }
  };
  const fetchBets = async () => {
    try {
      const res = await API.graphql({
        query: listBets
      });

      // Transform bets into the same structure as your state expects
      const betsData = {};
      res.data.listBets.items.forEach((bet) => {
        // Map person to index
        const personIndex = personse_extended.indexOf(bet.person);
        if (personIndex === -1) return;

        if (!betsData[bet.matchId]) betsData[bet.matchId] = {};
        betsData[bet.matchId][personIndex] = bet.choice;
      });

      setBets(betsData);
    } catch (err) {
      console.error("Error fetching bets:", err);
      setLoadError(`Kunde inte hämta tips: ${getGraphqlErrorMessage(err)}`);
    }
  };


  // Hämtar unika veckor+säsonger
  const fetchWeeks = useCallback(async () => {
    try {
      const res = await API.graphql({ query: listMatches });
      const allMatches = res.data.listMatches.items;

      const uniqueWeeks = Array.from(
        new Set(allMatches.map((m) => `${m.season}-W${m.week}`))
      ).map((key) => {
        const [season, week] = key.split("-W");
        return { season, week: parseInt(week, 10) };
      });

      uniqueWeeks.sort((a, b) => {
        if (a.season === b.season) return a.week - b.week;
        return a.season.localeCompare(b.season);
      });

      setWeeks(uniqueWeeks);
      const currentWeek = getCurrentWeekNumber();
      const current = uniqueWeeks.find((w) => w.week === currentWeek);
      if (current) {
        setSelectedWeek(current);
      } else if (uniqueWeeks.length > 0) {
        setSelectedWeek(uniqueWeeks[0]);
      }
    } catch (error) {
      console.error("Error fetching weeks:", error);
      setLoadError(`Kunde inte hämta veckor: ${getGraphqlErrorMessage(error)}`);
    }
  }, []);

  useEffect(() => {
    fetchWeeks();   // <-- hämta veckorna vid mount
    fetchBets();    // hämta bets
  }, [fetchWeeks]);

  // När selectedWeek ändras => hämta matcher
  useEffect(() => {
    if (selectedWeek) {
      fetchMatches(selectedWeek);
    }
  }, [selectedWeek,]);






  const handleBet = async (matchId, personIndex, choice) => {
    //if personIndex is EXTRA_BET_INDEX and choice is already selected set personIndex +1
    if (personIndex >= EXTRA_BET_INDEX
    ) {
      console.warn("unexpected index", personIndex);
    }

    setBets((prev) => ({
      ...prev,
      [matchId]: {
        ...prev[matchId],
        [personIndex]: prev[matchId]?.[personIndex] === choice ? null : choice,
      },
    }));

    try {
      // Check if bet exists
      const existingBets = await API.graphql({
        query: listBets,
        variables: {
          filter: { matchId: { eq: matchId }, person: { eq: personse_extended[personIndex] } },
        },
      });

      // Filter by personIndex in JS

      const betItem = existingBets.data.listBets.items.find(
        (b) => b.person === personse_extended[personIndex]
      );
      if (betItem) {
        await API.graphql({
          query: updateBet,
          variables: { input: { id: betItem.id, choice } },
        });
      } else {
        await API.graphql({
          query: createBet,
          variables: { input: { matchId, person: personse_extended[personIndex], choice } },
        });
      }
    } catch (err) {
      console.error("Error saving bet:", err);
    }
  };

  const handleBet_extra = async (matchId, choice) => {

    let bet_index = -1;

    if (choice === '1') { bet_index = EXTRA_BET_INDEX }
    else if (choice === 'X') { bet_index = EXTRA_BET_INDEX + 1 }
    else if (choice === '2') { bet_index = EXTRA_BET_INDEX + 2 }
    else { console.warn("Error in choice", choice) }


    try {
      const existingBets = await API.graphql({
        query: listBets,
        variables: {
          filter: { matchId: { eq: matchId }, person: { eq: personse_extended[bet_index] } },
        },
      });

      // Filter by personIndex in JS
      const betItem_1 = existingBets.data.listBets.items.find(
        (b) => b.person === personse_extended[bet_index]
      );

      if (betItem_1?.choice === choice) { // Choice exists only if there is a tag.
        await API.graphql({
          query: deleteBet,
          variables: { input: { id: betItem_1.id } },
        });
      }
      else {
        await API.graphql({
          query: createBet,
          variables: { input: { matchId, person: personse_extended[bet_index], choice } },
        });

      }
    } catch (err) {
      console.error("Error saving bet:", err);
    }
    fetchBets();
  };

  const isChosen = (matchId, choice) => {
    let return_value = { backgroundColor: "white", color: "black", fontWeight: "normal" };

    if (!bets[matchId]) return return_value;
    let choice_person_flag = 0;
    let choice_extra_flag = 0;


    for (let index in Object.entries(bets[matchId])) {
      const [index_person, index_choice] = Object.entries(bets[matchId])[index];
      if (choice === index_choice) {
        if (index_person >= EXTRA_BET_INDEX) { choice_extra_flag = 1; }
        else { choice_person_flag = 1; }
      }
    }
    if (choice_extra_flag === 1 && choice_person_flag === 1) {
      return_value = { backgroundColor: "red", color: "white", fontWeight: "bold" }
    }
    else if (choice_extra_flag === 1) {
      return_value = { backgroundColor: "blue", color: "white", fontWeight: "normal" }
    }
    else if (choice_person_flag === 1) {
      return_value = { backgroundColor: "green", color: "white", fontWeight: "normal" }
    }

    return return_value
  };

  const calc_cost = () => {
    let totalCost = 1;

    if (matches.length === 0) // special case.
      totalCost = 0;

    matches.forEach((match) => {
      const matchBets = bets[match.id] || {};
      let count = 0;

      if (matchBets[3] !== undefined) {
        if (matchBets[0] === '1') { count -= 1 }
        else if (matchBets[1] === '1') { count -= 1 }
        else if (matchBets[2] === '1') { count -= 1 }
      }

      if (matchBets[4] !== undefined) {
        if (matchBets[0] === 'X') { count -= 1 }
        else if (matchBets[1] === 'X') { count -= 1 }
        else if (matchBets[2] === 'X') { count -= 1 }
      }

      if (matchBets[5] !== undefined) {
        if (matchBets[0] === '2') { count -= 1 }
        else if (matchBets[1] === '2') { count -= 1 }
        else if (matchBets[2] === '2') { count -= 1 }
      }


      let selection = Object.values(matchBets)
      let unique_selection = [...new Set(selection)]

      const numSelections = unique_selection.length + count;

      if (numSelections === 0) totalCost *= 0;
      else if (numSelections === 1) totalCost *= 1;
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
        Stryktipset, <br /> Kostnad: {calc_cost()}<br />
        {selectedWeek ? `Säsong: ${selectedWeek.season}, Vecka: ${selectedWeek.week}` : ""}
      </h1>
      {loadError && (
        <p role="alert" style={{ color: "#b00020", textAlign: "center" }}>
          {loadError}
        </p>
      )}

      <select
        style={{ fontSize: "20px", marginBottom: "20px", textAlign: "center" }}
        value={selectedWeek ? `${selectedWeek.season}-W${selectedWeek.week}` : ""}
        onChange={(e) => {
          const [season, week] = e.target.value.split("-W");
          setSelectedWeek({ season, week: parseInt(week, 10) });
        }}
      >
        {weeks.reverse().map((w, i) => (
          <option key={i} value={`${w.season}-W${w.week}`}>
            {w.season}, vecka {w.week}
          </option>
        ))}
      </select>

      {matches.sort((a, b) => a.roundId - b.roundId) // Sort by roundId ascending
.map((match) => (
        <div key={match.id} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", padding: "20px", marginBottom: "20px", border: "2px solid #ccc", borderRadius: "16px", textAlign: "center", alignItems: "center" }}>
          <div style={{ gridColumn: "1 / -1", fontSize: "20px", marginBottom: "15px", fontWeight: "bold" }}>
            {match.roundId}: {match.home} – {match.away}, {new Date(match.datetime).toLocaleString("sv-SE", {
              weekday: "short",
              hour: "2-digit",
              minute: "2-digit",
              day: "2-digit",
              month: "short"
            })}
          </div>

          {/* Extra bets buttons */}
          {["1", "X", "2"].map((choice) => (
            <button key={choice} onClick={() => handleBet_extra(match.id, choice)} style={{ ...buttonStyle, ...isChosen(match.id, choice) }}>
              {choice}
            </button>
          ))}

        </div>
      ))}

      {matches.sort((a, b) => a.roundId - b.roundId) // Sort by roundId ascending
.map((match) => (
        <div key={match.id} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", padding: "20px", marginBottom: "20px", border: "2px solid #ccc", borderRadius: "16px", textAlign: "center", alignItems: "center" }}>
          <div style={{ gridColumn: "1 / -1", fontSize: "20px", marginBottom: "15px", fontWeight: "bold" }}>
            {match.roundId}: {match.home} – {match.away}, {new Date(match.datetime).toLocaleString("sv-SE", {
              weekday: "short",
              hour: "2-digit",
              minute: "2-digit",
              day: "2-digit",
              month: "short"
            })}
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