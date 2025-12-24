/**
 * MSHSAA (Missouri State High School Activities Association) Data Scraper
 * 
 * This module fetches and parses school standings and schedule data from the MSHSAA website.
 * 
 * Data Flow:
 * 1. School Search: Uses a static list of known Missouri schools for fast, reliable search
 * 2. Standings: Scrapes district standings pages for W-L records, points, and statistics
 * 3. Schedules: Parses game-by-game results to compute conference records
 * 
 * Key MSHSAA URL Patterns:
 * - District Standings: /MySchool/DistrictStandings.aspx?s={schoolId}&alg={sportId}
 * - Schedule: /MySchool/Schedule.aspx?s={schoolId}&alg={sportId}
 * 
 * Rate Limiting: 200ms minimum between requests to avoid overwhelming MSHSAA servers
 * Caching: 5-minute TTL on all fetched pages to reduce duplicate requests
 */

import * as cheerio from "cheerio";
import type { SchoolSearchResult, SchoolStanding, GameResult, ConferenceRecord } from "@shared/schema";

const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

// In-memory cache for MSHSAA responses (reduces duplicate network requests)
const requestCache = new Map<string, { data: string; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Rate limiting to prevent overwhelming MSHSAA servers
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 200; // 200ms between requests

async function rateLimitedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest));
  }
  
  lastRequestTime = Date.now();
  
  return fetch(url, {
    ...options,
    headers: {
      "User-Agent": USER_AGENT,
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      ...options.headers,
    },
  });
}

async function cachedFetch(url: string): Promise<string | null> {
  // Check cache
  const cached = requestCache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  
  try {
    const response = await rateLimitedFetch(url);
    if (!response.ok) {
      console.error(`Failed to fetch ${url}: ${response.status}`);
      return null;
    }
    
    const html = await response.text();
    requestCache.set(url, { data: html, timestamp: Date.now() });
    return html;
  } catch (error) {
    console.error(`Error fetching ${url}:`, error);
    return null;
  }
}

// Known Missouri high schools - comprehensive list for fast local search
const KNOWN_SCHOOLS: SchoolSearchResult[] = [
  { id: 20, name: "Appleton City High School", city: "Appleton City" },
  { id: 22, name: "Archie High School", city: "Archie" },
  { id: 306, name: "Green Ridge High School", city: "Green Ridge" },
  { id: 327, name: "Jasper High School", city: "Jasper" },
  { id: 335, name: "Lakeland High School", city: "Deepwater" },
  { id: 345, name: "Lincoln High School", city: "Lincoln" },
  { id: 367, name: "Midway High School", city: "Cleveland" },
  { id: 406, name: "Osceola High School", city: "Osceola" },
  { id: 424, name: "Rich Hill High School", city: "Rich Hill" },
  { id: 275, name: "Drexel High School", city: "Drexel" },
  { id: 342, name: "Liberal High School", city: "Liberal" },
  { id: 388, name: "Nevada High School", city: "Nevada" },
  { id: 147, name: "El Dorado Springs High School", city: "El Dorado Springs" },
  { id: 285, name: "Lamar High School", city: "Lamar" },
  { id: 110, name: "Clinton High School", city: "Clinton" },
  { id: 529, name: "Warsaw High School", city: "Warsaw" },
  { id: 83, name: "Butler High School", city: "Butler" },
  { id: 509, name: "Warrensburg High School", city: "Warrensburg" },
  { id: 251, name: "Harrisonville High School", city: "Harrisonville" },
  { id: 65, name: "Belton High School", city: "Belton" },
  { id: 300, name: "Grandview High School", city: "Grandview" },
  { id: 394, name: "Raymore-Peculiar High School", city: "Peculiar" },
  { id: 333, name: "Lee's Summit High School", city: "Lee's Summit" },
  { id: 334, name: "Lee's Summit North High School", city: "Lee's Summit" },
  { id: 336, name: "Lee's Summit West High School", city: "Lee's Summit" },
  { id: 73, name: "Blue Springs High School", city: "Blue Springs" },
  { id: 74, name: "Blue Springs South High School", city: "Blue Springs" },
  { id: 339, name: "Liberty High School", city: "Liberty" },
  { id: 340, name: "Liberty North High School", city: "Liberty" },
  { id: 422, name: "Raytown High School", city: "Raytown" },
  { id: 423, name: "Raytown South High School", city: "Raytown" },
  { id: 376, name: "Oak Grove High School", city: "Oak Grove" },
  { id: 400, name: "Platte County High School", city: "Platte City" },
  { id: 263, name: "Kearney High School", city: "Kearney" },
  { id: 455, name: "Smithville High School", city: "Smithville" },
  { id: 149, name: "Excelsior Springs High School", city: "Excelsior Springs" },
  { id: 410, name: "Odessa High School", city: "Odessa" },
  { id: 90, name: "Cameron High School", city: "Cameron" },
  { id: 91, name: "Chillicothe High School", city: "Chillicothe" },
  { id: 357, name: "Maryville High School", city: "Maryville" },
  { id: 269, name: "Kirksville High School", city: "Kirksville" },
  { id: 372, name: "Moberly High School", city: "Moberly" },
  { id: 119, name: "Columbia Hickman High School", city: "Columbia" },
  { id: 120, name: "Columbia Rock Bridge High School", city: "Columbia" },
  { id: 121, name: "Columbia Battle High School", city: "Columbia" },
  { id: 255, name: "Jefferson City High School", city: "Jefferson City" },
  { id: 437, name: "Sedalia Smith-Cotton High School", city: "Sedalia" },
  { id: 355, name: "Marshall High School", city: "Marshall" },
  { id: 293, name: "Springfield Kickapoo High School", city: "Springfield" },
  { id: 294, name: "Springfield Central High School", city: "Springfield" },
  { id: 295, name: "Springfield Parkview High School", city: "Springfield" },
  { id: 296, name: "Springfield Hillcrest High School", city: "Springfield" },
  { id: 256, name: "Joplin High School", city: "Joplin" },
  { id: 542, name: "Webb City High School", city: "Webb City" },
  { id: 92, name: "Carl Junction High School", city: "Carl Junction" },
  { id: 93, name: "Carthage High School", city: "Carthage" },
  { id: 365, name: "Neosho High School", city: "Neosho" },
  { id: 362, name: "McDonald County High School", city: "Anderson" },
  { id: 364, name: "Monett High School", city: "Monett" },
  { id: 49, name: "Aurora High School", city: "Aurora" },
  { id: 369, name: "Mt. Vernon High School", city: "Mt. Vernon" },
  { id: 79, name: "Branson High School", city: "Branson" },
  { id: 373, name: "Nixa High School", city: "Nixa" },
  { id: 390, name: "Ozark High School", city: "Ozark" },
  { id: 421, name: "Republic High School", city: "Republic" },
  { id: 550, name: "Willard High School", city: "Willard" },
  { id: 433, name: "Rolla High School", city: "Rolla" },
  { id: 486, name: "Sullivan High School", city: "Sullivan" },
  { id: 497, name: "Union High School", city: "Union" },
  { id: 531, name: "Washington High School", city: "Washington" },
  { id: 217, name: "Francis Howell High School", city: "St. Charles" },
  { id: 218, name: "Francis Howell Central High School", city: "St. Charles" },
  { id: 219, name: "Francis Howell North High School", city: "St. Charles" },
  { id: 462, name: "St. Charles High School", city: "St. Charles" },
  { id: 463, name: "St. Charles West High School", city: "St. Charles" },
  { id: 220, name: "Fort Zumwalt East High School", city: "St. Peters" },
  { id: 221, name: "Fort Zumwalt North High School", city: "O'Fallon" },
  { id: 222, name: "Fort Zumwalt South High School", city: "St. Peters" },
  { id: 223, name: "Fort Zumwalt West High School", city: "O'Fallon" },
  { id: 379, name: "O'Fallon High School", city: "O'Fallon" },
  { id: 498, name: "Troy Buchanan High School", city: "Troy" },
  { id: 537, name: "Wentzville Holt High School", city: "Wentzville" },
  { id: 538, name: "Wentzville Liberty High School", city: "Wentzville" },
  { id: 186, name: "Festus High School", city: "Festus" },
  { id: 122, name: "De Soto High School", city: "De Soto" },
  { id: 261, name: "Hillsboro High School", city: "Hillsboro" },
  { id: 354, name: "Marquette High School", city: "Chesterfield" },
  { id: 329, name: "Lafayette High School", city: "Wildwood" },
  { id: 161, name: "Eureka High School", city: "Eureka" },
  { id: 386, name: "Parkway Central High School", city: "Chesterfield" },
  { id: 387, name: "Parkway North High School", city: "Creve Coeur" },
  { id: 389, name: "Parkway West High School", city: "Ballwin" },
  { id: 270, name: "Kirkwood High School", city: "Kirkwood" },
  { id: 540, name: "Webster Groves High School", city: "Webster Groves" },
  { id: 112, name: "Clayton High School", city: "Clayton" },
  { id: 496, name: "Ladue Horton Watkins High School", city: "St. Louis" },
  { id: 192, name: "Hazelwood Central High School", city: "Florissant" },
  { id: 193, name: "Hazelwood East High School", city: "St. Louis" },
  { id: 194, name: "Hazelwood West High School", city: "Hazelwood" },
  { id: 392, name: "Pattonville High School", city: "Maryland Heights" },
  { id: 432, name: "Ritenour High School", city: "St. Louis" },
  { id: 195, name: "McCluer High School", city: "Florissant" },
  { id: 196, name: "McCluer North High School", city: "Florissant" },
  { id: 371, name: "Normandy High School", city: "St. Louis" },
  { id: 500, name: "University City High School", city: "University City" },
  { id: 1, name: "Affton High School", city: "St. Louis" },
  { id: 344, name: "Lindbergh High School", city: "St. Louis" },
  { id: 361, name: "Mehlville High School", city: "St. Louis" },
  { id: 380, name: "Oakville High School", city: "St. Louis" },
  { id: 85, name: "Cape Girardeau Central High School", city: "Cape Girardeau" },
  { id: 252, name: "Jackson High School", city: "Jackson" },
  { id: 396, name: "Perryville High School", city: "Perryville" },
  { id: 428, name: "Poplar Bluff High School", city: "Poplar Bluff" },
  { id: 443, name: "Sikeston High School", city: "Sikeston" },
  { id: 260, name: "Kennett High School", city: "Kennett" },
  { id: 473, name: "St. Joseph Central High School", city: "St. Joseph" },
  { id: 474, name: "St. Joseph Benton High School", city: "St. Joseph" },
  { id: 262, name: "Kansas City Central High School", city: "Kansas City" },
  { id: 330, name: "Lee's Summit North High School", city: "Lee's Summit" },
  { id: 539, name: "Wentzville Timberland High School", city: "Wentzville" },
];

export async function searchSchools(query: string): Promise<SchoolSearchResult[]> {
  if (!query || query.length < 2) {
    return [];
  }

  const normalizedQuery = query.toLowerCase().trim();
  
  // Search known schools for quick results
  const localResults = KNOWN_SCHOOLS.filter(school => 
    school.name.toLowerCase().includes(normalizedQuery) ||
    (school.city && school.city.toLowerCase().includes(normalizedQuery))
  );

  // Return local results - this provides reliable, fast search
  return localResults.slice(0, 20);
}

/**
 * Fetches standings data for a single school from MSHSAA district standings page.
 * 
 * Parsing Strategy:
 * 1. Primary: Parse district standings table using hidden hfSchoolID inputs to identify rows
 * 2. Fallback: Extract basic W-L record from schedule page title/header
 * 3. Last resort: Return school info from known schools list with zero stats
 * 
 * Table Structure (varies by district):
 * - Format A: School | PF | PA | PPG | OPPG | Wins | Losses | Win%
 * - Format B: School | PF | PA | PPG | OPPG | Wins | Losses | Ties | Win%
 * Win% column is identified by searching for '%' character to handle both formats.
 */
export async function fetchSchoolStandings(
  schoolId: number,
  sportId: number,
  level: string = "Varsity"
): Promise<SchoolStanding | null> {
  try {
    const districtUrl = `https://www.mshsaa.org/MySchool/DistrictStandings.aspx?s=${schoolId}&alg=${sportId}`;
    const districtHtml = await cachedFetch(districtUrl);
    
    if (districtHtml) {
      const $ = cheerio.load(districtHtml);
      
      // Find rows with hidden school ID inputs matching our target school
      const rows = $("tr").filter((_, el) => {
        const hiddenInput = $(el).find("input[type='hidden'][id*='hfSchoolID']");
        if (hiddenInput.length) {
          const rowSchoolId = parseInt(hiddenInput.attr("value") || "0");
          return rowSchoolId === schoolId;
        }
        return false;
      });
      
      if (rows.length > 0) {
        const row = $(rows[0]);
        const cells = row.find("td");
        
        if (cells.length >= 7) {
          // Table format varies by district:
          // Format A: School | PF | PA | PPG | OPPG | Wins | Losses | Win%
          // Format B: School | PF | PA | PPG | OPPG | Wins | Losses | Ties | Win%
          const schoolCell = $(cells[0]);
          const name = schoolCell.find("a").text().trim() || schoolCell.text().trim().replace(/\s+/g, ' ');
          const logoImg = schoolCell.find("img");
          const logoUrl = logoImg.attr("src") 
            ? (logoImg.attr("src")?.startsWith('http') 
                ? logoImg.attr("src") 
                : `https://www.mshsaa.org${logoImg.attr("src")?.startsWith('/') ? '' : '/'}${logoImg.attr("src")}`)
            : undefined;
          
          const pointsFor = parseFloat($(cells[1]).text().trim()) || 0;
          const pointsAgainst = parseFloat($(cells[2]).text().trim()) || 0;
          const ppg = parseFloat($(cells[3]).text().trim()) || 0;
          const oppg = parseFloat($(cells[4]).text().trim()) || 0;
          const wins = parseInt($(cells[5]).text().trim()) || 0;
          const losses = parseInt($(cells[6]).text().trim()) || 0;
          
          // Find win percentage - look for column containing '%'
          let winPercentage = 0;
          for (let i = 7; i < cells.length; i++) {
            const text = $(cells[i]).text().trim();
            if (text.includes('%')) {
              winPercentage = parseFloat(text.replace('%', '')) || 0;
              break;
            }
          }
          
          // Fallback: calculate from wins/losses if not found
          if (winPercentage === 0 && (wins > 0 || losses > 0)) {
            winPercentage = (wins / (wins + losses)) * 100;
          }
          
          return {
            schoolId,
            schoolName: name || `School ${schoolId}`,
            logoUrl,
            pointsFor,
            pointsAgainst,
            ppg,
            oppg,
            wins,
            losses,
            winPercentage,
          };
        }
      }
    }
    
    // Fallback: fetch the schedule page to get basic info
    const scheduleUrl = `https://www.mshsaa.org/MySchool/Schedule.aspx?s=${schoolId}&alg=${sportId}`;
    const scheduleHtml = await cachedFetch(scheduleUrl);
    
    if (scheduleHtml) {
      const $ = cheerio.load(scheduleHtml);
      
      // Get school name from page title (format: "MSHSAA [School Name] [Sport] Schedule")
      const title = $("title").text().trim();
      const titleMatch = title.match(/MSHSAA\s+(.+?)\s+(?:Boys|Girls)?\s*(?:Basketball|Football|Baseball|Softball|Soccer|Volleyball)/i);
      const schoolName = titleMatch ? titleMatch[1].trim() : `School ${schoolId}`;
      
      // Look for season record - format varies: "Season Record: (3-3)" or just numbers
      const recordMatch = scheduleHtml.match(/Season Record[:\s]*\(?(\d+)-(\d+)\)?/i);
      const wins = recordMatch ? parseInt(recordMatch[1]) : 0;
      const losses = recordMatch ? parseInt(recordMatch[2]) : 0;
      
      // Calculate win percentage
      const totalGames = wins + losses;
      const winPercentage = totalGames > 0 ? (wins / totalGames) * 100 : 0;
      
      // For schedule page, we don't have aggregated PF/PA stats readily available
      // Return basic record data
      return {
        schoolId,
        schoolName,
        pointsFor: 0,
        pointsAgainst: 0,
        ppg: 0,
        oppg: 0,
        wins,
        losses,
        winPercentage,
      };
    }
    
    // Return minimal data if we can't fetch anything
    const knownSchool = KNOWN_SCHOOLS.find(s => s.id === schoolId);
    return {
      schoolId,
      schoolName: knownSchool?.name || `School ${schoolId}`,
      city: knownSchool?.city,
      pointsFor: 0,
      pointsAgainst: 0,
      ppg: 0,
      oppg: 0,
      wins: 0,
      losses: 0,
      winPercentage: 0,
    };
  } catch (error) {
    console.error(`Error fetching standings for school ${schoolId}:`, error);
    
    const knownSchool = KNOWN_SCHOOLS.find(s => s.id === schoolId);
    return {
      schoolId,
      schoolName: knownSchool?.name || `School ${schoolId}`,
      city: knownSchool?.city,
      pointsFor: 0,
      pointsAgainst: 0,
      ppg: 0,
      oppg: 0,
      wins: 0,
      losses: 0,
      winPercentage: 0,
    };
  }
}

/**
 * Fetches game-by-game schedule results for a school.
 * Used to compute conference records by filtering games against list opponents.
 * 
 * Schedule Row Structure:
 * - Game rows have IDs like "rptActivitySchedule_ctl##_trItem"
 * - data-level attribute: "1" = High School (Varsity/JV), "2" = Junior High
 * - Opponent link contains school ID in href: Schedule.aspx?s={opponentId}
 * - Outcome cell (tdOutcome): "W" or "L"
 * - Score cell (tdScoreTime): "XX-YY" format
 */
export async function fetchSchoolSchedule(
  schoolId: number,
  sportId: number,
  level: string = "Varsity"
): Promise<GameResult[]> {
  try {
    const scheduleUrl = `https://www.mshsaa.org/MySchool/Schedule.aspx?s=${schoolId}&alg=${sportId}`;
    const scheduleHtml = await cachedFetch(scheduleUrl);
    
    if (!scheduleHtml) {
      return [];
    }
    
    const $ = cheerio.load(scheduleHtml);
    const games: GameResult[] = [];
    
    // Map level to MSHSAA data-level attribute values
    const dataLevel = level === "Junior High" ? "2" : "1";
    
    // Find game rows - they have IDs like rptActivitySchedule_ctl##_trItem
    // Filter by data-level attribute
    $(`tr[id*='rptActivitySchedule'][id*='trItem'][data-level='${dataLevel}']`).each((_, row) => {
      const $row = $(row);
      
      // Get opponent info from link
      const opponentLink = $row.find("a[id*='aOpponent']");
      if (!opponentLink.length) return;
      
      const href = opponentLink.attr("href") || "";
      const opponentIdMatch = href.match(/Schedule\.aspx\?s=(\d+)/);
      if (!opponentIdMatch) return;
      
      const opponentId = parseInt(opponentIdMatch[1]);
      const opponentName = opponentLink.text().trim();
      
      // Get outcome (W or L)
      const outcomeCell = $row.find("td[id*='tdOutcome']");
      const outcomeText = outcomeCell.text().trim().toUpperCase();
      
      // Skip games without results (upcoming games)
      if (!outcomeText.includes('W') && !outcomeText.includes('L')) return;
      
      const isWin = outcomeText.includes('W');
      
      // Get score
      const scoreCell = $row.find("td[id*='tdScoreTime']");
      const scoreText = scoreCell.text().trim();
      const scoreMatch = scoreText.match(/(\d+)\s*-\s*(\d+)/);
      
      let pointsFor = 0;
      let pointsAgainst = 0;
      
      if (scoreMatch) {
        const score1 = parseInt(scoreMatch[1]);
        const score2 = parseInt(scoreMatch[2]);
        // Higher score is winner's points
        if (isWin) {
          pointsFor = Math.max(score1, score2);
          pointsAgainst = Math.min(score1, score2);
        } else {
          pointsFor = Math.min(score1, score2);
          pointsAgainst = Math.max(score1, score2);
        }
      }
      
      // Get date
      const dateCell = $row.find("td.gamedate");
      const date = dateCell.text().trim().replace(/[^\d\/]/g, '');
      
      games.push({
        opponentId,
        opponentName,
        isWin,
        pointsFor,
        pointsAgainst,
        date: date || undefined,
      });
    });
    
    return games;
  } catch (error) {
    console.error(`Error fetching schedule for school ${schoolId}:`, error);
    return [];
  }
}

/**
 * Computes conference record by filtering games to only those against teams in the list.
 * A "conference" game is any game where the opponent's school ID exists in the provided list.
 */
function computeConferenceRecord(
  games: GameResult[],
  conferenceSchoolIds: number[]
): ConferenceRecord {
  const conferenceGames = games.filter(game => 
    conferenceSchoolIds.includes(game.opponentId)
  );
  
  return {
    wins: conferenceGames.filter(g => g.isWin).length,
    losses: conferenceGames.filter(g => !g.isWin).length,
    pointsFor: conferenceGames.reduce((sum, g) => sum + g.pointsFor, 0),
    pointsAgainst: conferenceGames.reduce((sum, g) => sum + g.pointsAgainst, 0),
  };
}

/**
 * Fetches standings and schedules for multiple schools, computing conference records.
 * 
 * Pipeline:
 * 1. Batch fetch standings and schedules (3 schools at a time with 500ms delays)
 * 2. Aggregate schedules by school
 * 3. Compute conference records for each school (games vs other schools in list)
 * 4. Sort results by overall win percentage
 */
export async function fetchMultipleSchoolStandings(
  schoolIds: number[],
  sportId: number,
  level: string = "Varsity"
): Promise<SchoolStanding[]> {
  const results: SchoolStanding[] = [];
  const schedulesBySchool = new Map<number, GameResult[]>();
  
  const batchSize = 3;
  for (let i = 0; i < schoolIds.length; i += batchSize) {
    const batch = schoolIds.slice(i, i + batchSize);
    
    // Fetch both standings and schedules in parallel for each school
    const batchResults = await Promise.all(
      batch.map(async (id) => {
        const [standing, schedule] = await Promise.all([
          fetchSchoolStandings(id, sportId, level),
          fetchSchoolSchedule(id, sportId, level),
        ]);
        return { id, standing, schedule };
      })
    );
    
    for (const { id, standing, schedule } of batchResults) {
      if (standing) {
        results.push(standing);
      }
      schedulesBySchool.set(id, schedule);
    }
    
    // Delay between batches
    if (i + batchSize < schoolIds.length) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  // Compute conference records for each school
  for (const standing of results) {
    const schedule = schedulesBySchool.get(standing.schoolId) || [];
    standing.conferenceRecord = computeConferenceRecord(schedule, schoolIds);
  }
  
  // Sort by win percentage descending
  return results.sort((a, b) => b.winPercentage - a.winPercentage);
}

// Export for testing
export { KNOWN_SCHOOLS };
