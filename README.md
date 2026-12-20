# Park Passport

Live site: https://inst377-us-nat-parks.vercel.app/

## Description

Park Passport is a web app for finding and keeping track of US National Parks. Some parks get a lot more attention than others, so it is easy to miss the smaller ones. The National Park Service website has a lot of information, but there is no one place to keep track of which parks you have been to or want to go to.

Park Passport shows every national park as a pin on a map of the US. You can click a pin to see the park's address, a description, and a link to its NPS page. Each park can be marked as Visited or added to a Wishlist, and the My Parks page shows your saved parks and how many parks you have visited.

Park information comes from the National Park Service API. Saved parks are stored in a Supabase database.

## Target Browsers

The site is made for desktop browsers:

- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Safari (Mac)

It also loads on phones (Safari on iOS and Chrome on Android), but the map works best on a computer.

## Developer Manual

See the Developer Manual below, or in docs/DeveloperManual.md.

# Developer Manual

This is for developers who will work on Park Passport in the future.

## How the App Works

- The back end is a Node.js and Express server in index.js. It gets park data from the NPS API and saves parks in Supabase.
- The front end is HTML, CSS, and JavaScript in the public folder.
- The map is made with amCharts 5 and the progress bar is made with Chart.js.

## Installing

You need Node.js, a Supabase account, and an NPS API key.

1. Clone the repository:

```
git clone https://github.com/cgbuchan/inst377---us-nat-parks.git
```

2. Go into the project folder and install the dependencies:

```
npm install
```

3. In Supabase, make two tables named visited_parks and wishlist_parks. Each table needs these columns:

- id (int8, primary key)
- created_at (timestamptz, default now())
- park_code (text)
- park_name (text)

4. Make a file named .env in the main project folder with your keys:

```
SUPABASE_URL=your-supabase-url
SUPABASE_KEY=your-supabase-key
NPS_API_KEY=your-nps-api-key
```

## Running the App

To run it on your computer:

```
npm start
```

Then go to http://localhost:3000 in your browser.

To run it on Vercel, connect the GitHub repository to Vercel and add SUPABASE_URL, SUPABASE_KEY, and NPS_API_KEY in the project's Environment Variables settings.

## Tests

There are no automated tests right now. To test the app by hand:

- Go to http://localhost:3000/parks and check that a list of parks shows up.
- Go to http://localhost:3000/saved/visited and http://localhost:3000/saved/wishlist and check that they return a list.
- On the map page, click a park and try the Visited, Wishlist, and Reset buttons. The pin color should change.

## API

GET /parks

- Gets the national parks from the NPS API. Returns each park's code, name, description, website, latitude, longitude, address, and state.

GET /saved/visited and GET /saved/wishlist

- Gets the saved parks from the visited_parks or wishlist_parks table.

POST /saved/visited and POST /saved/wishlist

- Saves a park to the visited_parks or wishlist_parks table. The body needs park_code and park_name.

DELETE /saved/:parkCode

- Removes a park from both tables. Used by the Reset button.

## Known Bugs

- American Samoa and the US Virgin Islands do not show on the map because the map only covers the 50 states.
- Sequoia and Kings Canyon show as one pin because the NPS API lists them together.
- Clicking a button twice saves the park twice in the database.
- A park can be on both lists at the same time.
- There are no user accounts, so everyone shares the same lists.

## Future Plans

- Add user accounts so each person has their own lists.
- Remove a park from the wishlist when it is marked as visited.
- Stop the same park from being saved twice.
- Show Sequoia and Kings Canyon as two separate parks.
- Add a search bar to the map page.
