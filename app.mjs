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

export function compareWeekdayWeekend(records) {
  const groups = records.reduce((result, record) => {
    const day = new Date(`${record.date}T12:00:00Z`).getUTCDay();
    result[day === 0 || day === 6 ? "weekend" : "weekday"].push(record);
    return result;
  }, { weekday: [], weekend: [] });

  const summarize = (group) => group.length === 0
    ? { count: 0, averageDuration: 0, averageEnergy: 0 }
    : {
        count: group.length,
        averageDuration: average(group.map(({ duration }) => duration)),
        averageEnergy: average(group.map(({ energy }) => energy))
      };
  const weekday = summarize(groups.weekday);
  const weekend = summarize(groups.weekend);

  return {
    weekday,
    weekend,
    durationDifference: weekend.averageDuration - weekday.averageDuration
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
  const comparison = compareWeekdayWeekend(sleepRecords);
  document.querySelector("#average-duration").textContent = formatDuration(summary.averageDuration);
  document.querySelector("#restful-nights").textContent = `${summary.restfulNights} / ${sleepRecords.length}`;
  document.querySelector("#average-energy").textContent = summary.averageEnergy.toFixed(1);
  document.querySelector("#bedtime-range").textContent = `${summary.earliestBedtime}–${summary.latestBedtime}`;
  document.querySelector("#night-count").textContent = `${sleepRecords.length} nights`;
  document.querySelector("#weekday-duration").textContent = formatDuration(comparison.weekday.averageDuration);
  document.querySelector("#weekend-duration").textContent = formatDuration(comparison.weekend.averageDuration);
  document.querySelector("#weekday-energy").textContent = `${comparison.weekday.averageEnergy.toFixed(1)} energy · ${comparison.weekday.count} nights`;
  document.querySelector("#weekend-energy").textContent = `${comparison.weekend.averageEnergy.toFixed(1)} energy · ${comparison.weekend.count} nights`;
  const differenceMinutes = Math.round(Math.abs(comparison.durationDifference) * 60);
  document.querySelector("#comparison-summary").textContent = comparison.durationDifference >= 0
    ? `Weekend sleep was ${differenceMinutes} min longer`
    : `Weekend sleep was ${differenceMinutes} min shorter`;

  const firstDate = formatNight(sleepRecords[0].date).replace(/^\w+,?\s*/, "");
  const lastDate = formatNight(sleepRecords.at(-1).date).replace(/^\w+,?\s*/, "");
  document.querySelector("#date-range").textContent = `${firstDate} – ${lastDate}`;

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

