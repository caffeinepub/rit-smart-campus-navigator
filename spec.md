# RIT Smart Campus Navigator

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Welcome/splash screen with RIT branding and "Explore Campus" CTA
- Interactive SVG campus map with tappable location markers
- Smart search bar that highlights locations on the map
- Location detail panel (name, description, category, "Get Directions" button)
- Navigation view with animated SVG route line and step-by-step directions
- Category filter buttons: Departments, Facilities, Offices, Hostels, Event Locations
- Dark mode toggle
- Multi-language toggle (English / Marathi)
- Voice navigation (text-to-speech for directions)
- Emergency contacts section
- "Nearest facility" quick button
- Bottom navigation bar (Map, Search, Categories, Emergency)
- Campus location data (JSON) for: Main Gate, Admin Office, Library, Canteen, Auditorium, Parking, Boys Hostel, Girls Hostel, CSE Dept, Mechanical Dept, Civil Dept, Electrical Dept

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Define campus locations data (name, category, description, x/y on SVG, icon, directions steps)
2. Build Welcome screen component with animated logo
3. Build SVG campus map with marker overlays; handle tap/click to select location
4. Build search bar with live filter + map highlight
5. Build location detail bottom sheet/panel
6. Build navigation view: animated polyline path + direction steps list + estimated time
7. Build category quick-filter row
8. Build bottom navigation tabs
9. Implement dark mode (CSS class toggle + localStorage)
10. Implement language toggle (EN/MR strings map)
11. Implement voice navigation via Web Speech API
12. Implement nearest facility logic (distance from gate)
13. Add emergency contacts modal
14. Ensure mobile-first, touch-friendly, smooth transitions
