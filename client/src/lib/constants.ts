export const SPORTS = [
  { id: 5, name: "Basketball", gender: "Boys", season: "Winter" },
  { id: 6, name: "Basketball", gender: "Girls", season: "Winter" },
  { id: 19, name: "Football (11-Man)", gender: "Boys", season: "Fall" },
  { id: 21, name: "Football (8-Man)", gender: "Boys", season: "Fall" },
  { id: 3, name: "Baseball", gender: "Boys", season: "Spring" },
  { id: 38, name: "Softball", gender: "Girls", season: "Fall" },
  { id: 68, name: "Softball", gender: "Girls", season: "Spring" },
  { id: 33, name: "Soccer", gender: "Boys", season: "Fall" },
  { id: 34, name: "Soccer", gender: "Girls", season: "Spring" },
  { id: 56, name: "Volleyball", gender: "Boys", season: "Spring" },
  { id: 57, name: "Volleyball", gender: "Girls", season: "Fall" },
  { id: 48, name: "Tennis", gender: "Boys", season: "Spring" },
  { id: 49, name: "Tennis", gender: "Girls", season: "Fall" },
  { id: 23, name: "Golf", gender: "Boys", season: "Fall" },
  { id: 24, name: "Golf", gender: "Girls", season: "Spring" },
  { id: 11, name: "Cross Country", gender: "Boys", season: "Fall" },
  { id: 12, name: "Cross Country", gender: "Girls", season: "Fall" },
  { id: 52, name: "Track and Field", gender: "Boys", season: "Spring" },
  { id: 53, name: "Track and Field", gender: "Girls", season: "Spring" },
  { id: 44, name: "Swimming and Diving", gender: "Boys", season: "Winter" },
  { id: 45, name: "Swimming and Diving", gender: "Girls", season: "Winter" },
  { id: 64, name: "Wrestling", gender: "Boys", season: "Winter" },
  { id: 79, name: "Wrestling", gender: "Girls", season: "Winter" },
  { id: 1, name: "Scholar Bowl", gender: "Coed", season: "Activities" },
  { id: 41, name: "Speech and Debate", gender: "Coed", season: "Activities" },
  { id: 29, name: "Music", gender: "Coed", season: "Activities" },
  { id: 89, name: "Theatre", gender: "Coed", season: "Activities" },
] as const;

export const LEVELS = ["Varsity", "Junior Varsity", "Junior High"] as const;

export const SEASONS = [
  "2025-2026",
  "2024-2025", 
  "2023-2024",
  "2022-2023",
  "2021-2022",
  "2020-2021",
  "2019-2020",
] as const;

export function getSportById(id: number) {
  return SPORTS.find(s => s.id === id);
}

export function getSportDisplayName(id: number) {
  const sport = getSportById(id);
  if (!sport) return "Unknown Sport";
  if (sport.gender === "Coed") return sport.name;
  return `${sport.gender} ${sport.name}`;
}

export function getUniqueSportNames() {
  const names = new Set(SPORTS.map(s => s.name));
  return Array.from(names).sort();
}

export function getGendersForSport(sportName: string) {
  const genders = SPORTS.filter(s => s.name === sportName).map(s => s.gender);
  return Array.from(new Set(genders));
}

export function getSportIdByNameAndGender(name: string, gender: string) {
  const sport = SPORTS.find(s => s.name === name && s.gender === gender);
  return sport?.id;
}
