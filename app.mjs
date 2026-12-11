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

const bedtimeMinutes = (bedtime) => {
  const [hours, minutes] = bedtime.split(":").map(Number);
  return (hours < 12 ? hours + 24 : hours) * 60 + minutes;
};

const formatBedtime = (minutes) => {
  const roundedMinutes = Math.round(minutes) % (24 * 60);
  const hours = Math.floor(roundedMinutes / 60);
  const minutePart = roundedMinutes % 60;
  return `${hours.toString().padStart(2, "0")}:${minutePart.toString().padStart(2, "0")}`;
};

export function getBedtimeConsistency(records) {
  if (records.length === 0) {
    return { averageBedtime: "—", averageDeviationMinutes: 0, label: "No bedtime data yet." };
  }

  const times = records.map(({ bedtime }) => bedtimeMinutes(bedtime));
  const averageMinutes = average(times);
  const averageDeviationMinutes = Math.round(average(times.map((minutes) => Math.abs(minutes - averageMinutes))));
  const label = averageDeviationMinutes <= 30
    ? "Your bedtime stayed within a steady rhythm."
    : averageDeviationMinutes <= 60
      ? "Your bedtime was fairly steady, with room to tighten the routine."
      : "Your bedtime varied noticeably across the week.";

  return {
    averageBedtime: formatBedtime(averageMinutes),
    averageDeviationMinutes,
    label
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
  const consistency = getBedtimeConsistency(sleepRecords);
  document.querySelector("#average-duration").textContent = formatDuration(summary.averageDuration);
  document.querySelector("#restful-nights").textContent = `${summary.restfulNights} / ${sleepRecords.length}`;
  document.querySelector("#average-energy").textContent = summary.averageEnergy.toFixed(1);
  document.querySelector("#bedtime-range").textContent = `${summary.earliestBedtime}–${summary.latestBedtime}`;
  document.querySelector("#night-count").textContent = `${sleepRecords.length} nights`;
  document.querySelector("#average-bedtime").textContent = consistency.averageBedtime;
  document.querySelector("#bedtime-deviation").textContent = `± ${consistency.averageDeviationMinutes} min average drift`;
  document.querySelector("#consistency-note").textContent = consistency.label;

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

