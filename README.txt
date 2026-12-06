CYBERDECK CHAT — OFFLINE PWA

WHAT'S INCLUDED
- Two-person manual chat. You write both sides yourself.
- Person names and profile photos can be customized.
- The sender turn automatically switches after each message.
- You can manually choose the next turn in Settings.
- Dark and White themes.
- Upload a wallpaper; it is saved locally and can be selected again by leaving it in place (the saved wallpaper is restored automatically).
- Wallpaper shade slider.
- Export conversation as a text file.
- Messages, names, theme, profile photos and wallpaper are stored on this device/browser.
- Service worker caches the app shell for offline use after the first successful online load.

HOW TO RUN
1. Extract the ZIP.
2. Put the folder on a static HTTPS host, or run a local development server.
   Example with Python: python -m http.server 8000
3. Open http://localhost:8000 in Chrome.
4. Keep the page open once while online so the service worker can cache the app.
5. Use the browser menu → Install app / Add to Home Screen.

IMPORTANT
- A PWA needs HTTPS (or localhost) for service workers. Opening index.html directly as file:// will show the page but offline installation/caching will not work.
- After the first successful load, the app shell works offline.
- All conversation data remains in the browser's IndexedDB/localStorage. Clearing browser site data can erase it. Export important chats as backup.
- This is a local personal chat simulation, not a network chat service. Both people are manually represented by you.
- The optional Google Fonts import is only decorative; if offline, system fonts are used instead.
