# MSHSAA Conference Standings Tracker

## Overview
A web application for creating custom school standings pages from MSHSAA (Missouri State High School Activities Association) data. Users can create and save custom lists of schools (e.g., conference groupings) and view standings data including W-L records, points for/against, and statistics.

## Current State
- Fully functional web application with dashboard, list creation, and standings viewing
- PostgreSQL database for persisting school lists
- MSHSAA data scraping with caching and rate limiting
- Dark/light theme support
- CSV export for standings data

## Key Features
1. **School Search**: Search from known Missouri high schools with partial matching
2. **Manual ID Entry**: Add any school by MSHSAA ID for schools not in the search list
3. **Sport Filters**: Filter by sport, gender (Boys/Girls/Co-ed), and level (Varsity/JV/JH)
4. **Saved Lists**: Create, edit, and delete custom school lists with names
5. **Standings Table**: View sortable standings with W-L, PF, PA, PPG, OPPG, Win%
6. **Export**: Download standings as CSV
7. **Current Season Only**: Always uses current/most recent season data

## Project Architecture

### Frontend (client/)
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI components with Tailwind CSS
- Pages: Dashboard, New List, List View

### Backend (server/)
- Express.js server
- Drizzle ORM with PostgreSQL
- MSHSAA scraping with cheerio for HTML parsing
- In-memory caching (5-min TTL) and rate limiting (200ms between requests)

### Database Schema
- `schoolLists`: Saved lists with name, school IDs, sport settings
- `cachedSchools`: Cache of school metadata

## Technical Notes
- School search uses a static list of ~100 known schools for reliability (MSHSAA's JS-based search is not scrapable)
- Users can add schools by ID if not in the search list
- Standings scraping parses MSHSAA's district standings pages using cheerio
- Rate limiting prevents overwhelming MSHSAA servers

## File Structure
```
client/src/
  pages/         - Dashboard, NewList, ListView
  components/    - UI components (sidebar, filters, tables)
  lib/           - Constants (sports, levels), utilities
server/
  routes.ts      - API endpoints
  mshsaa.ts      - MSHSAA scraping logic
  storage.ts     - Database operations
shared/
  schema.ts      - Drizzle schema and types
```

## Recent Changes
- 2024-12-24: Added conference record feature - displays Conf W/L columns in standings table calculated from head-to-head games between teams in the same list
- 2024-12-24: Conference records respect level filter (Varsity/JV/JH) using data-level attribute filtering
- 2024-12-24: Fixed school ID mappings (Drexel=275, Liberal=342) in KNOWN_SCHOOLS
- 2024-12-24: Fixed win percentage parsing to handle variable table structures (with/without ties column)
- 2024-12-24: Improved scraper to use hidden school ID inputs for accurate data matching
- 2024-12-24: Added missing WEMO conference schools (Jasper ID 327, Midway ID 367)
- 2024-12-24: Added manual school ID entry feature
- 2024-12-24: Improved MSHSAA scraping with cheerio, caching, rate limiting
- 2024-12-24: Built complete frontend with dashboard, list management, standings
