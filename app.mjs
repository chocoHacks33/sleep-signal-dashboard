export const sleepRecords = [
  { date: "2026-12-01", bedtime: "23:18", wakeTime: "06:34", duration: 7.27, quality: 4, energy: 4, routine: "Reading" },
  { date: "2026-12-02", bedtime: "23:52", wakeTime: "06:30", duration: 6.63, quality: 3, energy: 3, routine: "Late screen" },
  { date: "2026-12-03", bedtime: "22:58", wakeTime: "06:42", duration: 7.73, quality: 5, energy: 5, routine: "Evening walk" },
  { date: "2026-12-04", bedtime: "00:14", wakeTime: "06:48", duration: 6.57, quality: 3, energy: 2, routine: "Late caffeine" },
  { date: "2026-12-05", bedtime: "23:09", wakeTime: "07:05", duration: 7.93, quality: 4, energy: 4, routine: "Stretching" },
  { date: "2026-12-06", bedtime: "23:35", wakeTime: "07:22", duration: 7.78, quality: 4, energy: 4, routine: "Reading" },
  { date: "2026-12-07", bedtime: "22:47", wakeTime: "06:37", duration: 7.83, quality: 5, energy: 5, routine: "Evening walk" }
];

const average = (values) => values.reduce((total, value) => total + value, 0) / values.length;

export function getSleepSummary(records) {
  if (records.length === 0) {
    return { averageDuration: 0, restfulNights: 0, averageEnergy: 0, earliestBedtime: "—", latestBedtime: "—" };
  }

  const bedtimes = records
    .map(({ bedtime }) => ({
      bedtime,
      order: Number(bedtime.slice(0, 2)) < 12
        ? Number(bedtime.slice(0, 2)) + 24 + Number(bedtime.slice(3)) / 60
        : Number(bedtime.slice(0, 2)) + Number(bedtime.slice(3)) / 60
    }))
    .sort((left, right) => left.order - right.order);
  return {
    averageDuration: average(records.map(({ duration }) => duration)),
    restfulNights: records.filter(({ quality }) => quality >= 4).length,
    averageEnergy: average(records.map(({ energy }) => energy)),
    earliestBedtime: bedtimes[0].bedtime,
    latestBedtime: bedtimes.at(-1).bedtime
  };
}

export function formatDuration(hours) {
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  return `${wholeHours}h ${minutes.toString().padStart(2, "0")}m`;
}

export function normalizeSleepTarget(value, fallback = 7.5) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 4 || parsed > 12) return fallback;
  return Math.round(parsed * 4) / 4;
}

export function getGoalSummary(records, target) {
  const nightsAtGoal = records.filter(({ duration }) => duration >= target).length;
  return {
    nightsAtGoal,
    percent: records.length === 0 ? 0 : Math.round((nightsAtGoal / records.length) * 100)
  };
}

const formatNight = (date) => new Intl.DateTimeFormat("en", {
  weekday: "short",
  month: "short",
  day: "numeric"
}).format(new Date(`${date}T12:00:00`));

const ratingDots = (value, label) => `
  <span class="rating" aria-label="${label}: ${value} out of 5">
    ${Array.from({ length: 5 }, (_, index) => `<span class="rating-dot${index < value ? " is-filled" : ""}" aria-hidden="true"></span>`).join("")}
  </span>`;

function render() {
  const summary = getSleepSummary(sleepRecords);
  document.querySelector("#average-duration").textContent = formatDuration(summary.averageDuration);
  document.querySelector("#restful-nights").textContent = `${summary.restfulNights} / ${sleepRecords.length}`;
  document.querySelector("#average-energy").textContent = summary.averageEnergy.toFixed(1);
  document.querySelector("#bedtime-range").textContent = `${summary.earliestBedtime}–${summary.latestBedtime}`;
  document.querySelector("#night-count").textContent = `${sleepRecords.length} nights`;

  const firstDate = formatNight(sleepRecords[0].date).replace(/^\w+,?\s*/, "");
  const lastDate = formatNight(sleepRecords.at(-1).date).replace(/^\w+,?\s*/, "");
  document.querySelector("#date-range").textContent = `${firstDate} – ${lastDate}`;

  const targetInput = document.querySelector("#sleep-target");
  const savedTarget = normalizeSleepTarget(localStorage.getItem("sleep-signal-target"));
  targetInput.value = savedTarget;

  const updateGoal = (target, message = "") => {
    const goal = getGoalSummary(sleepRecords, target);
    document.querySelector("#goal-result").textContent = `${goal.nightsAtGoal} of ${sleepRecords.length} nights reached ${target}h`;
    const progress = document.querySelector("#goal-progress");
    progress.value = goal.percent;
    progress.textContent = `${goal.percent}%`;
    document.querySelector("#goal-status").textContent = message;
  };
  updateGoal(savedTarget);

  document.querySelector("#goal-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const target = normalizeSleepTarget(targetInput.value);
    targetInput.value = target;
    localStorage.setItem("sleep-signal-target", String(target));
    updateGoal(target, `Saved a ${target}-hour nightly target on this device.`);
  });

  document.querySelector("#sleep-rows").innerHTML = sleepRecords.map((record) => `
    <tr>
      <th scope="row">${formatNight(record.date)}</th>
      <td>${record.bedtime}–${record.wakeTime}</td>
      <td><strong>${formatDuration(record.duration)}</strong></td>
      <td>${ratingDots(record.quality, "Sleep quality")}</td>
      <td>${ratingDots(record.energy, "Morning energy")}</td>
      <td><span class="routine-pill">${record.routine}</span></td>
    </tr>
  `).join("");
}

if (typeof document !== "undefined") {
  render();
}

