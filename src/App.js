import React, { useCallback, useState } from "react";
import { useEffect } from "react";

import "./App.css";
import { apiClient } from "./amplify";
import {
  createBet,
  createCompletedTab,
  updateBet,
  updateCompletedTab,
} from "./graphql/mutations";
import {
  listBets,
  listCompletedTabs,
  listMatches,
} from "./graphql/queries";

const API = apiClient ?? {
  graphql: () => Promise.reject(
    new Error("Amplify backend is not configured. Run npm run sandbox.")
  ),
};

const persons = ["Guy", "Tomas"];
const personse_extended = [...persons, "Extra1", "Extra2", "Extra3"];
let EXTRA_BET_INDEX = persons.length

export const calculateCost = (matches, bets) => {
  if (matches.length === 0) return 0;

  return matches.reduce((totalCost, match) => {
    const matchBets = Object.entries(bets[match.id] ?? {});
    const personalChoices = new Set(
      matchBets
        .filter(([personIndex]) => Number(personIndex) < EXTRA_BET_INDEX)
        .map(([, choice]) => choice)
    );
    const commonChoices = new Set(
      matchBets
        .filter(([personIndex]) => Number(personIndex) >= EXTRA_BET_INDEX)
        .map(([, choice]) => choice)
    );
    const selections = new Set(
      [...personalChoices, ...commonChoices].filter(
        (choice) =>
          (choice === "1" || choice === "X" || choice === "2") &&
          !(personalChoices.has(choice) && commonChoices.has(choice))
      )
    );

    if (selections.size === 0) return 0;
    return totalCost * Math.min(selections.size, 3);
  }, 1);
};

export const getMatchResultChoice = (match) => {
  const scoreHome = match?.scoreHome;
  const scoreAway = match?.scoreAway;

  if (
    scoreHome === undefined ||
    scoreHome === null ||
    scoreAway === undefined ||
    scoreAway === null ||
    (typeof scoreHome === "string" && scoreHome.trim() === "") ||
    (typeof scoreAway === "string" && scoreAway.trim() === "")
  ) {
    return null;
  }

  const home = Number(scoreHome);
  const away = Number(scoreAway);
  if (!Number.isFinite(home) || !Number.isFinite(away)) return null;
  if (home === away) return "X";
  return home > away ? "1" : "2";
};

export const shouldShowUpdatedAt = (match, now = new Date()) => {
  if (
    !match.updatedAt ||
    match.status === "Slut" ||
    match.status === "Inställd" ||
    match.status === "Ej startad"
  ) {
    return false;
  }

  const matchStart = new Date(match.datetime);
  return Number.isNaN(matchStart.getTime()) || matchStart <= now;
};

export const isCorrectPersonalBet = (match, bets) => {
  const resultChoice = getMatchResultChoice(match);
  if (!resultChoice) return false;

  const matchBets = bets[match.id] ?? {};
  return persons.some(
    (person) => matchBets[persons.indexOf(person)] === resultChoice
  );
};

export const isCorrectGemensamBet = (match, bets) => {
  const resultChoice = getMatchResultChoice(match);
  if (!resultChoice) return false;

  const matchBets = bets[match.id] ?? {};
  const selectedByPerson = isCorrectPersonalBet(match, bets);
  const selectedCommonly = Object.entries(matchBets).some(
    ([personIndex, choice]) =>
      Number(personIndex) >= EXTRA_BET_INDEX && choice === resultChoice
  );

  return selectedByPerson !== selectedCommonly;
};

export const isCorrectBet = (match, bets, activeBetTab) => {
  const resultChoice = getMatchResultChoice(match);
  if (!resultChoice) return false;

  const matchBets = bets[match.id] ?? {};
  if (activeBetTab === "Gemensam") {
    return isCorrectGemensamBet(match, bets);
  }

  const personIndex = persons.indexOf(activeBetTab);
  return personIndex >= 0 && matchBets[personIndex] === resultChoice;
};

export const isCorrectMatchBet = (match, bets) =>
  isCorrectGemensamBet(match, bets);

export const getResultSummary = (matches, bets, activeBetTab) => {
  const matchesWithResults = matches.filter((match) =>
    getMatchResultChoice(match)
  );
  const correct = matchesWithResults.filter((match) =>
    isCorrectBet(match, bets, activeBetTab)
  ).length;

  return {
    correct,
    total: matchesWithResults.length,
  };
};

export const getPersonalBetChoiceStyle = (
  match,
  bets,
  activeBetTab,
  choice
) => {
  const personIndex = persons.indexOf(activeBetTab);
  const selected = bets[match.id]?.[personIndex] === choice;

  if (!selected || !getMatchResultChoice(match)) return undefined;

  return isCorrectBet(match, bets, activeBetTab)
    ? { backgroundColor: "var(--green)", color: "white" }
    : { backgroundColor: "#b91c1c", color: "white" };
};

export const getWeekKey = (selectedWeek) =>
  selectedWeek
    ? `${selectedWeek.season}-W${selectedWeek.week}`
    : null;

export const getCompletedTabId = (selectedWeek, activeBetTab) =>
  `${selectedWeek.season}-W${selectedWeek.week}-${activeBetTab}`;

export const isActiveBetTabDone = (
  completedTabs,
  selectedWeek,
  activeBetTab
) => {
  const selectedWeekKey = getWeekKey(selectedWeek);
  return Boolean(
    selectedWeekKey &&
      completedTabs[selectedWeekKey]?.[activeBetTab] === true
  );
};

export const canMarkActiveBetTabDone = (activeBetTab, cost) =>
  activeBetTab !== "Gemensam" || cost === 192;

export const getLatestWeek = (weeks) => {
  if (!Array.isArray(weeks) || weeks.length === 0) return null;

  return [...weeks].sort((a, b) => {
    const seasonComparison = String(b.season).localeCompare(String(a.season));
    if (seasonComparison !== 0) return seasonComparison;
    return b.week - a.week;
  })[0];
};

export const getGemensamChoiceIndicators = (match, bets, choice) => ({
  tomas: bets[match.id]?.[persons.indexOf("Tomas")] === choice,
  guy: bets[match.id]?.[persons.indexOf("Guy")] === choice,
});

const getCopyBlocks = (choices) => {
  if (choices.length === 13) {
    return [
      choices.slice(0, 3),
      choices.slice(3, 6),
      choices.slice(6, 9),
      choices.slice(9, 13),
    ];
  }

  const blocks = [];
  for (let index = 0; index < choices.length; index += 3) {
    blocks.push(choices.slice(index, index + 3));
  }
  return blocks;
};

export const getBetCopyText = (matches, bets, selectedWeek, activeBetTab) => {
  const sortedMatches = [...matches].sort((a, b) => a.roundId - b.roundId);

  if (activeBetTab === "Gemensam") {
    const matchChoices = sortedMatches.map((match) => {
      const matchBets = bets[match.id] ?? {};
      const personChoices = new Set(
        persons
          .map((person) => matchBets[persons.indexOf(person)])
          .filter((choice) => choice === "1" || choice === "X" || choice === "2")
      );
      const commonChoices = new Set(
        ["1", "X", "2"].filter(
          (choice, choiceOffset) =>
            matchBets[EXTRA_BET_INDEX + choiceOffset] === choice
        )
      );

      const choices = ["1", "X", "2"].filter(
        (choice) =>
          (personChoices.has(choice) || commonChoices.has(choice)) &&
          !(personChoices.has(choice) && commonChoices.has(choice))
      );
      return choices
        .map((choice) => (choice === "X" ? "x" : choice))
        .join("") || "-";
    });

    const blocks = getCopyBlocks(matchChoices).map((block) =>
      block.join("\n")
    );
    return `Vår rad:\n${blocks.join("\n\n")}`;
  }

  const personIndex = persons.indexOf(activeBetTab);
  const matchChoices = sortedMatches.map((match) => {
    const choice = bets[match.id]?.[personIndex];
    if (choice === "1" || choice === "2") return choice;
    return choice === "X" ? "x" : "-";
  });

  const blocks = getCopyBlocks(matchChoices).map((block) =>
    block.join("")
  );
  return `Min rad:\n${blocks.join(" ")}`;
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
  const [activeBetTab, setActiveBetTab] = useState("Gemensam");
  const [isDoneConfirmOpen, setIsDoneConfirmOpen] = useState(false);
  const [completedTabs, setCompletedTabs] = useState({});
  const [completedTabRecords, setCompletedTabRecords] = useState({});
  const [copyStatus, setCopyStatus] = useState("");

  // Hämtar matcher för vald vecka
  const fetchMatches = useCallback(async (weekObj) => {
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
  }, []);
  const fetchBets = useCallback(async () => {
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
  }, []);

  const fetchCompletedTabs = useCallback(async () => {
    try {
      const res = await API.graphql({ query: listCompletedTabs });
      const completedByWeek = {};
      const recordsByWeek = {};

      res.data.listCompletedTabs.items.forEach((record) => {
        const weekKey = `${record.season}-W${record.week}`;
        if (!completedByWeek[weekKey]) completedByWeek[weekKey] = {};
        if (!recordsByWeek[weekKey]) recordsByWeek[weekKey] = {};

        if (record.completed) {
          completedByWeek[weekKey][record.person] = true;
        }
        recordsByWeek[weekKey][record.person] = record;
      });

      setCompletedTabs(completedByWeek);
      setCompletedTabRecords(recordsByWeek);
    } catch (error) {
      console.error("Error fetching completed tabs:", error);
      setLoadError(
        `Kunde inte hämta klarmarkeringar: ${getGraphqlErrorMessage(error)}`
      );
    }
  }, []);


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
      setSelectedWeek(getLatestWeek(uniqueWeeks));
    } catch (error) {
      console.error("Error fetching weeks:", error);
      setLoadError(`Kunde inte hämta veckor: ${getGraphqlErrorMessage(error)}`);
    }
  }, []);

  useEffect(() => {
    fetchWeeks();   // <-- hämta veckorna vid mount
    fetchBets();    // hämta bets
    fetchCompletedTabs();
  }, [fetchWeeks, fetchBets, fetchCompletedTabs]);

  // När selectedWeek ändras eller en ny data kommer från databasen
  useEffect(() => {
    if (!selectedWeek) return undefined;

    fetchMatches(selectedWeek);
    let refreshInProgress = false;
    const refreshInterval = window.setInterval(() => {
      if (refreshInProgress) return;

      refreshInProgress = true;
      Promise.all([
        fetchMatches(selectedWeek),
        fetchBets(),
        fetchCompletedTabs(),
      ]).finally(() => {
        refreshInProgress = false;
      });
    }, 5000);

    return () => window.clearInterval(refreshInterval);
  }, [selectedWeek, fetchMatches, fetchBets, fetchCompletedTabs]);

  const handleBet = async (matchId, personIndex, choice) => {
    if (isActiveBetTabDone(completedTabs, selectedWeek, activeBetTab)) return;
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
    if (isActiveBetTabDone(completedTabs, selectedWeek, activeBetTab)) return;

    let bet_index = -1;

    if (choice === '1') { bet_index = EXTRA_BET_INDEX }
    else if (choice === 'X') { bet_index = EXTRA_BET_INDEX + 1 }
    else if (choice === '2') { bet_index = EXTRA_BET_INDEX + 2 }
    else { console.warn("Error in choice", choice) }

    setBets((prev) => ({
      ...prev,
      [matchId]: {
        ...prev[matchId],
        [bet_index]:
          prev[matchId]?.[bet_index] === choice ? "0" : choice,
      },
    }));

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

      if (betItem_1?.choice === choice) {
        await API.graphql({
          query: updateBet,
          variables: { input: { id: betItem_1.id, choice: "0" } },
        });
      } else if (betItem_1) {
        await API.graphql({
          query: updateBet,
          variables: { input: { id: betItem_1.id, choice } },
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
      return_value = { backgroundColor: "var(--common-blue)", color: "white", fontWeight: "normal" }
    }
    else if (choice_person_flag === 1) {
      return_value = { backgroundColor: "var(--green)", color: "white", fontWeight: "normal" }
    }

    return return_value
  };

  const calc_cost = () => {
    return calculateCost(matches, bets);
  };

  const currentCost = calc_cost();
  const hasResults = matches.some((match) => getMatchResultChoice(match));
  const selectedWeekKey = getWeekKey(selectedWeek);
  const activeBetTabDone = isActiveBetTabDone(
    completedTabs,
    selectedWeek,
    activeBetTab
  );
  const canMarkDone = canMarkActiveBetTabDone(activeBetTab, currentCost);

  const markActiveBetTabDone = async () => {
    if (!selectedWeekKey || !canMarkDone) return;

    const existingRecord =
      completedTabRecords[selectedWeekKey]?.[activeBetTab];

    try {
      let record;
      if (existingRecord) {
        const res = await API.graphql({
          query: updateCompletedTab,
          variables: {
            input: {
              id: existingRecord.id,
              completed: true,
            },
          },
        });
        record = res.data.updateCompletedTab;
      } else {
        const res = await API.graphql({
          query: createCompletedTab,
          variables: {
            input: {
              id: getCompletedTabId(selectedWeek, activeBetTab),
              season: selectedWeek.season,
              week: selectedWeek.week,
              person: activeBetTab,
              completed: true,
            },
          },
        });
        record = res.data.createCompletedTab;
      }

      setCompletedTabs((prev) => ({
        ...prev,
        [selectedWeekKey]: {
          ...prev[selectedWeekKey],
          [activeBetTab]: true,
        },
      }));
      setCompletedTabRecords((prev) => ({
        ...prev,
        [selectedWeekKey]: {
          ...prev[selectedWeekKey],
          [activeBetTab]: record,
        },
      }));
    } catch (error) {
      console.error("Error marking tab done:", error);
      setLoadError(
        `Kunde inte markera ${activeBetTab} som klar: ${getGraphqlErrorMessage(error)}`
      );
    }
  };

  const copyActiveBet = async () => {
    const text = getBetCopyText(matches, bets, selectedWeek, activeBetTab);

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!copied) throw new Error("Kopiering stöds inte");
      }
      setCopyStatus("Kopierat");
    } catch (error) {
      console.error("Error copying bet:", error);
      setCopyStatus("Kunde inte kopiera");
    }
  };

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="brand">
          <img
            className="brand-logo"
            src={`${process.env.PUBLIC_URL}/stryktipset192.png`}
            alt="Stryktipset"
          />
          <div>
            <p className="eyebrow">Stryktips för veckan</p>
            <h1>Stryktipset</h1>
            {selectedWeek && (
              <p className="week-summary">
                Säsong {selectedWeek.season} · Vecka {selectedWeek.week}
              </p>
            )}
          </div>
        </div>
        <div className="cost-card" aria-label={`Total kostnad: ${currentCost} kronor`}>
          <span>Total kostnad</span>
          <strong>{currentCost} kr</strong>
        </div>
      </header>

      {loadError && (
        <p role="alert" className="error-message">
          {loadError}
        </p>
      )}

      <section className="controls" aria-label="Inställningar för tips">
        <label htmlFor="week-select">Välj vecka</label>
        <select
          id="week-select"
          value={selectedWeek ? `${selectedWeek.season}-W${selectedWeek.week}` : ""}
          onChange={(e) => {
            const [season, week] = e.target.value.split("-W");
            setCopyStatus("");
            setSelectedWeek({ season, week: parseInt(week, 10) });
          }}
        >
          {[...weeks].reverse().map((week) => (
            <option
              key={`${week.season}-${week.week}`}
              value={`${week.season}-W${week.week}`}
            >
              Säsong {week.season}, vecka {week.week}
            </option>
          ))}
        </select>

        <div className="tab-group" role="group" aria-label="Välj vem du tippar för">
          {["Tomas", "Guy", "Gemensam"].map((tab) => {
            const resultSummary = getResultSummary(matches, bets, tab);
            const tabDone =
              selectedWeekKey &&
              completedTabs[selectedWeekKey]?.[tab] === true;
            return (
              <button
                key={tab}
                type="button"
                className={[
                  "tab-button",
                  activeBetTab === tab ? "active" : "",
                  tab === "Gemensam" ? "common-tab" : "",
                ].filter(Boolean).join(" ")}
                aria-pressed={activeBetTab === tab}
                onClick={() => {
                  setCopyStatus("");
                  setActiveBetTab(tab);
                }}
              >
                <span>{tab}</span>
                {tabDone && <span aria-label={`${tab} är klar`}>✓</span>}
                {hasResults && (
                  <span className="tab-result-note">
                    {resultSummary.correct} av {resultSummary.total} rätt
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="done-actions">
          <button
            type="button"
            className={`done-button${activeBetTabDone ? " done" : ""}`}
            disabled={activeBetTabDone}
            onClick={() => setIsDoneConfirmOpen(true)}
          >
            {activeBetTabDone ? "Klar ✓" : "Klar"}
          </button>
          {activeBetTabDone && (
            <button
              type="button"
              className="copy-button"
              onClick={copyActiveBet}
              aria-live="polite"
            >
              {copyStatus || "Kopiera"}
            </button>
          )}
        </div>
      </section>

      {isDoneConfirmOpen && (
        <div className="modal-backdrop" role="presentation">
          <section
            className="confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="done-confirm-title"
            aria-describedby="done-confirm-description"
          >
            <h2 id="done-confirm-title">Är du säker?</h2>
            <p id="done-confirm-description">
              Markera {activeBetTab}-tipsen som klara för vecka{" "}
              {selectedWeek?.week}?
            </p>
            {activeBetTab === "Gemensam" && (
              <p
                id="gemensam-cost-help"
                className={`done-help${canMarkDone ? " ready" : ""}`}
              >
                Gemensam måste ha genererat exakt 192 kr i kostnad.
                {" "}Nuvarande kostnad: {currentCost} kr.
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="modal-cancel"
                autoFocus
                onClick={() => setIsDoneConfirmOpen(false)}
              >
                Avbryt
              </button>
              <button
                type="button"
                className="modal-confirm"
                disabled={!canMarkDone}
                onClick={async () => {
                  setIsDoneConfirmOpen(false);
                  await markActiveBetTabDone();
                }}
              >
                Ja, markera som klar
              </button>
            </div>
          </section>
        </div>
      )}

      {activeBetTab === "Gemensam" && (
        <div className="legend" aria-label="Förklaring av färger">
          <span><i className="legend-dot person" />Personligt val</span>
          <span><i className="legend-dot extra" />Gemensamt val</span>
          <span><i className="legend-dot both" />Deaktiverad av Gemensam</span>
        </div>
      )}

      <section className="matches" aria-label="Matcher">
        {[...matches]
          .sort((a, b) => a.roundId - b.roundId)
          .map((match) => (
            <article
              key={match.id}
              className={[
                "match-card",
                getMatchResultChoice(match) ? "has-result" : "",
                isCorrectBet(match, bets, activeBetTab) ? "correct" : "",
              ].filter(Boolean).join(" ")}
            >
              <div className="match-meta">
                <div className="match-number">
                  Match {match.roundId + 1},
                </div>
                <p className="match-time">
                  {new Date(match.datetime).toLocaleString("sv-SE", {
                    weekday: "long",
                    hour: "2-digit",
                    minute: "2-digit",
                    day: "2-digit",
                    month: "short",
                  })}
                </p>
              </div>
              <h2>{match.home} – {match.away}</h2>
              {((match.scoreHome !== undefined &&
                match.scoreHome !== null &&
                match.scoreAway !== undefined &&
                match.scoreAway !== null) ||
                match.status) && (
                <div className="match-result" aria-label="Aktuellt matchresultat">
                  {match.scoreHome !== undefined &&
                    match.scoreHome !== null &&
                    match.scoreAway !== undefined &&
                    match.scoreAway !== null && (
                    <strong>{match.scoreHome} – {match.scoreAway}</strong>
                  )}
                  {match.status && <span>{match.status}</span>}
                  {shouldShowUpdatedAt(match) && (
                    <small>
                      Senast uppdaterat:{" "}
                      {new Date(match.updatedAt).toLocaleString("sv-SE", {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "2-digit",
                        month: "short",
                      })}
                    </small>
                  )}
                </div>
              )}
              <div className="choice-group" role="group" aria-label={`Tips för ${match.home} mot ${match.away}`}>
                {activeBetTab === "Gemensam" ? (
                  ["1", "X", "2"].map((choice) => {
                    const indicators = getGemensamChoiceIndicators(
                      match,
                      bets,
                      choice
                    );
                    return (
                      <button
                        key={choice}
                        type="button"
                        className="choice-button"
                        aria-label={`Välj ${choice}${indicators.tomas ? ", Tomas har valt detta" : ""}${indicators.guy ? ", Guy har valt detta" : ""}`}
                        onClick={() => handleBet_extra(match.id, choice)}
                        style={isChosen(match.id, choice)}
                        disabled={activeBetTabDone}
                      >
                        {indicators.tomas && (
                          <span className="choice-person-note choice-person-note-tomas" aria-hidden="true">
                            T
                          </span>
                        )}
                        {choice}
                        {indicators.guy && (
                          <span className="choice-person-note choice-person-note-guy" aria-hidden="true">
                            G
                          </span>
                        )}
                      </button>
                    );
                  })
                ) : (
                  ["1", "X", "2"].map((choice) => {
                    const personIndex = persons.indexOf(activeBetTab);
                    const selected = bets[match.id]?.[personIndex] === choice;
                    return (
                      <button
                        key={choice}
                        type="button"
                        className={selected ? "choice-button selected" : "choice-button"}
                        aria-pressed={selected}
                        aria-label={`Välj ${choice}`}
                        onClick={() => handleBet(match.id, personIndex, choice)}
                        disabled={activeBetTabDone}
                        style={getPersonalBetChoiceStyle(
                          match,
                          bets,
                          activeBetTab,
                          choice
                        )}
                      >
                        {choice}
                      </button>
                    );
                  })
                )}
              </div>
            </article>
          ))}
      </section>
    </main>
  );
}