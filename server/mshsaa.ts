import * as cheerio from "cheerio";
import type { SchoolSearchResult, SchoolStanding } from "@shared/schema";

const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

// Simple in-memory cache for MSHSAA requests
const requestCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Rate limiting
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
  { id: 335, name: "Lakeland High School", city: "Deepwater" },
  { id: 345, name: "Lincoln High School", city: "Lincoln" },
  { id: 406, name: "Osceola High School", city: "Osceola" },
  { id: 424, name: "Rich Hill High School", city: "Rich Hill" },
  { id: 125, name: "Drexel High School", city: "Drexel" },
  { id: 412, name: "Liberal High School", city: "Liberal" },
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

export async function fetchSchoolStandings(
  schoolId: number,
  sportId: number,
  level: string = "Varsity"
): Promise<SchoolStanding | null> {
  try {
    // Fetch the district standings page for this school - it contains aggregated stats
    const districtUrl = `https://www.mshsaa.org/MySchool/DistrictStandings.aspx?s=${schoolId}&alg=${sportId}`;
    const districtHtml = await cachedFetch(districtUrl);
    
    if (districtHtml) {
      const $ = cheerio.load(districtHtml);
      
      // Extract school name from page header
      let schoolName = $("h1").first().text().trim() || `School ${schoolId}`;
      
      // Find the standings table
      const table = $("table").first();
      
      if (table.length) {
        // Find this school's row in the table
        const rows = table.find("tr");
        
        for (let i = 0; i < rows.length; i++) {
          const row = $(rows[i]);
          const link = row.find(`a[href*="Schedule.aspx?s=${schoolId}"]`);
          
          if (link.length) {
            const cells = row.find("td");
            
            if (cells.length >= 8) {
              // Table format: School | PF | PA | PPG | OPPG | Wins | Losses | Win%
              const schoolCell = $(cells[0]);
              const name = schoolCell.text().trim();
              const logoImg = schoolCell.find("img");
              const logoUrl = logoImg.attr("src") 
                ? `https://www.mshsaa.org${logoImg.attr("src")?.startsWith('/') ? '' : '/'}${logoImg.attr("src")}`
                : undefined;
              
              const pointsFor = parseFloat($(cells[1]).text().trim()) || 0;
              const pointsAgainst = parseFloat($(cells[2]).text().trim()) || 0;
              const ppg = parseFloat($(cells[3]).text().trim()) || 0;
              const oppg = parseFloat($(cells[4]).text().trim()) || 0;
              const wins = parseInt($(cells[5]).text().trim()) || 0;
              const losses = parseInt($(cells[6]).text().trim()) || 0;
              const winPctText = $(cells[7]).text().trim().replace('%', '');
              const winPercentage = parseFloat(winPctText) || 0;
              
              return {
                schoolId,
                schoolName: name || schoolName,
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
      }
    }
    
    // Fallback: fetch the schedule page to get basic info
    const scheduleUrl = `https://www.mshsaa.org/MySchool/Schedule.aspx?s=${schoolId}&alg=${sportId}`;
    const scheduleHtml = await cachedFetch(scheduleUrl);
    
    if (scheduleHtml) {
      const $ = cheerio.load(scheduleHtml);
      
      const schoolName = $("h1").first().text().trim() || `School ${schoolId}`;
      
      // Look for season record like "Season Record: (3-3)"
      const recordMatch = scheduleHtml.match(/Season Record:\s*\((\d+)-(\d+)\)/i);
      const wins = recordMatch ? parseInt(recordMatch[1]) : 0;
      const losses = recordMatch ? parseInt(recordMatch[2]) : 0;
      
      // Extract scores from game results
      let pointsFor = 0;
      let pointsAgainst = 0;
      let gamesWithScores = 0;
      
      // Find game rows in the schedule table
      const gameRows = $("table tr").filter((_, el) => {
        const text = $(el).text();
        return text.includes("Win") || text.includes("Loss");
      });
      
      gameRows.each((_, row) => {
        const text = $(row).text();
        // Look for scores like "Win 44 - 51" or "Loss 38 - 42"
        const scoreMatch = text.match(/(?:Win|Loss)\s+(\d+)\s*-\s*(\d+)/i);
        if (scoreMatch) {
          const isWin = text.toLowerCase().includes("win");
          const score1 = parseInt(scoreMatch[1]);
          const score2 = parseInt(scoreMatch[2]);
          
          if (isWin) {
            pointsFor += score1;
            pointsAgainst += score2;
          } else {
            pointsFor += score1;
            pointsAgainst += score2;
          }
          gamesWithScores++;
        }
      });
      
      const totalGames = wins + losses;
      const ppg = gamesWithScores > 0 ? pointsFor / gamesWithScores : 0;
      const oppg = gamesWithScores > 0 ? pointsAgainst / gamesWithScores : 0;
      const winPercentage = totalGames > 0 ? (wins / totalGames) * 100 : 0;
      
      return {
        schoolId,
        schoolName,
        pointsFor,
        pointsAgainst,
        ppg,
        oppg,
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

export async function fetchMultipleSchoolStandings(
  schoolIds: number[],
  sportId: number,
  level: string = "Varsity"
): Promise<SchoolStanding[]> {
  const results: SchoolStanding[] = [];
  
  // Fetch in small batches with delays to be respectful
  const batchSize = 3;
  for (let i = 0; i < schoolIds.length; i += batchSize) {
    const batch = schoolIds.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(id => fetchSchoolStandings(id, sportId, level))
    );
    
    for (const result of batchResults) {
      if (result) {
        results.push(result);
      }
    }
    
    // Delay between batches
    if (i + batchSize < schoolIds.length) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  // Sort by win percentage descending
  return results.sort((a, b) => b.winPercentage - a.winPercentage);
}

// Export for testing
export { KNOWN_SCHOOLS };
