# Campus Event Management & Registration Portal

A CA1 project: a front-end web app where students browse and register for campus events, and organizers create and manage them.
Built with HTML, CSS and vanilla JavaScript. All data is saved in the browser's localStorage, so no backend is needed.

*Live site:* https://madhanikaselvakumar.github.io/campus-event-portal/

## Team
- Madhanika S - 12621526
- Sane Sahithi Reddy - 12611788

## Features
- Student sign-up and login; organizer login (demo: admin / admin123)
- 6 pre-loaded sample events
- Event cards with banners, search, category filter, date filter and sort
- Live seat availability with a progress bar; "Full" disables registration
- Registration form with JavaScript validation
- Blocks over-registration and duplicate registration
- Confirmation slip with a unique ID and Print / Download
- Toast notifications (success, error, "almost full")
- My Registrations page with cancel (frees the seat)
- Admin dashboard: create, edit and delete events, statistics, seat bar chart, participant list and CSV export
- Venue maps and live navigation through Google Maps

## Technologies
HTML5, CSS3 (Flexbox, Grid, media queries), JavaScript (ES6), localStorage, Google Maps embed.

## Folder structure

campus-event-portal/
├── index.html        Home page
├── events.html       Event listing (student)
├── register.html     Registration form, slip, My Registrations
├── admin.html        Admin dashboard
├── login.html        Login and sign-up
├── css/style.css     All styling and print styles
└── js/
    ├── storage.js    Data, helpers, navbar, footer, toast, map helpers
    ├── auth.js       Login / sign-up
    ├── events.js     Listing, search, filter, sort
    ├── register.js   Registration, slip, cancel
    └── admin.js      Admin tools, chart, CSV export


## How to run locally
Download the project and open index.html in a browser.

## How to deploy on GitHub Pages
1. Create a public repository on GitHub.
2. Upload all files, keeping the css and js folders.
3. Go to Settings, then Pages.
4. Under Source choose "Deploy from a branch", select main and / (root), then Save.
5. After 1-2 minutes the site is live at https://<username>.github.io/<repository-name>/.

## Note
Data is stored in each visitor's own browser (localStorage), so it is not shared between devices.
