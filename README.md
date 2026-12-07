# A5
## Authors
Names: Tiffany Pai

Emails: Pait1@uci.edu


## Project Basics

## Project Basics

1. What framework(s) did you use?

Angular 20 (standalone components + signals) in TypeScript. Libraries: Bootstrap 5 (grid and utility classes only), Chart.js 4 (used directly, no wrapper), and Dexie.js 4 (a wrapper around IndexedDB). Fonts come from Google Fonts (Fredoka and Inter).

2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

Requires Node.js 20.19+ or 22.12+.

```bash
cd reality-check
npm install
npm start          # same as: npx ng serve
```

Then open http://localhost:4200. Saved lives are stored in your browser's IndexedDB, so use a normal (non-incognito) window if you want them to persist.

3. How long, in hours, did it take you to complete this assignment?

26

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

- Angular docs (signals, router input binding, standalone components): https://angular.dev
- Chart.js docs: https://www.chartjs.org/docs/latest/
- Dexie.js docs: https://dexie.org/docs/
- Bootstrap 5 docs: https://getbootstrap.com/docs/5.3/
- MDN, `<dialog>` and ARIA progressbar: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/progressbar_role
- Data: HUD Fair Market Rents FY2027 (https://www.huduser.gov/portal/datasets/fmr.html, file FY27_FMRs.xlsx) and the MIT Living Wage Calculator (https://livingwage.mit.edu/; one county page per city, linked inside the app)
- Fonts: https://fonts.google.com/specimen/Fredoka, https://fonts.google.com/specimen/Inter
- AI tool: Claude Code (Anthropic) was used to assess whether my initial idea was achievable within the available time, compare my independently written project plan against the actual A5 requirements, plan the demo video based on the grading criteria, and correct grammatical errors in the README.

  Example queries:
  - "Is my project idea achievable within the available time? How long would development take?"
  - "Compare my project plan against the actual A5 requirements and check whether it meets all the requirements."
  - "Based on the grading criteria, what should the demo video show? Plan the demonstration workflow and highlight the features I must demonstrate."
  - "Correct the grammatical errors in the README without changing the original meaning."

5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

None, but I did ask AI whether my idea was achievable.

## Requirements

### Overall

6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

12/10

- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 2/2 Use of design/accessibility principle (1 base + 1 bonus)
- 2/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling

7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

The app is styled as a "clean finance dashboard with a little game feel". **Fonts:** Fredoka (600) for headings, buttons, and big numbers gives it a playful, game-like look, while Inter stays as the readable body font. **Colors:** every color is a CSS variable: navy `#14213D` (navbar, headings, rent), teal `#0D9488` (buttons, selected choice cards, focus rings), a `#F8FAFC` background, and fixed green/red/brown for positive/negative/warning. The four spending categories always use the same colors in every chart and table. **Other CSS:** white cards with 12px rounded corners, 20px padding, and a soft box-shadow; pill-shaped buttons (`border-radius: 999px`); a "pressable" Next Month button with a bottom shadow; and capsule-shaped stat bars. Bootstrap's default `.btn`, `.form-control`, `.form-select`, and `.navbar` styles are all overridden.

### Part 2: Basic features

In a couple of sentences each, describe your app's ...

8. re-usable components.

There are 8 reusable components. Each takes data through `input()` and sends events back through `output()`. **CityCard** is shown 8 times on Explore. **ChoiceCard** is an accessible radio-group of 3 cards, used 4 times on the Sim page (12 cards in total). **LifeCard** is shown once per saved life on My Lives. **StatBar** (savings/happiness bar) appears on Sim and My Lives. **SummaryCard** shows the 4 key numbers in the live preview. **ExpenseChart** (donut chart plus matching table) is used in both the Sim setup and play views. **ChartView** is a generic Chart.js wrapper used by all 4 charts. **Navbar** appears on every page.

9. pages.

There are 3 routed pages, linked in the navbar: **Explore** (`/explore`) to search, sort, and inspect 8 US cities' real costs. **Life Sim** (`/sim`) has two phases: build a character with a live budget preview, then play through 12 months. **My Lives** (`/lives`) to manage saved lives and compare 2–3 of them side by side. Query parameters connect them: `/sim?city=austin` starts a life in a city, and `/sim?id=3` continues save #3. A missing save shows a "Save not found" state.

10. interactive feature(s).

- **Explore:** live search by city/state, 5 sort orders (A–Z, 1BR rent ↑/↓, base monthly cost ↑/↓), and a details panel with a rent bar chart plus table.
- **Sim setup:** choosing housing, food, transportation, and fun cards, or changing city or income, instantly recalculates monthly spending, money left over, savings rate, rent-to-income ratio, budget status, starting happiness, and the donut chart. No button is needed.
- **Validation:** an empty name or negative income shows an error and moves focus to the field.
- **Play:** "Next Month" deducts costs, may trigger a random life event (60% chance; car events only happen if you drive, transit events only if you take transit), and updates the savings/happiness bars, savings line chart, and month log. After month 12, a year-end title is awarded: Moving Back Home / Living the Dream / Surviving, Not Thriving / Getting By.
- **Rename:** click the character name during play to rename the save.
- **My Lives:** continue, delete (with a confirmation dialog), and compare 2–3 lives in a table, a grouped bar chart, and auto-generated conclusions (e.g. "B spends $1,182 more per month than A").

### Part 3: Advanced feature

11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.

**Back up logged data to device storage, using IndexedDB through Dexie.js.** The database `RealityCheckDB` has a `lives` table. Each record is a nested, JSON-structured document, not a single value. It stores:

- the player's choices (city, income, housing, food, transportation, fun);
- a snapshot of the real cost data at creation time (`baseCosts`);
- a random `seed`;
- the current month, savings, and happiness;
- a `history` array with one entry per month (its 4 expense amounts, the event that happened, and the savings/happiness afterwards);
- the final title.

`StorageService` provides full CRUD:

- **Create:** clicking "Start Life".
- **Read:** the My Lives list and the Continue link.
- **Update:** autosave on every "Next Month" and on rename.
- **Delete:** the confirmation dialog on My Lives.

Random events come from a seeded generator (mulberry32 with seed + month), so a save always replays identically: refreshing mid-game never changes what happened. This matters to the user because the whole point of the app is a year-long experiment. You can stop in month 5, close the tab, and continue later. You can also run several "what-if" lives (Irvine eating out vs. Austin cooking at home) and compare their real outcomes side by side. The data snapshot keeps an old save accurate even if the cost data is updated later, and editing one save never affects another.

### Part 4: Design & accessibility

12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

I implemented **two principles: responsive design and accessibility.**

**Responsive design.** The target users are college students and new grads deciding where to live. They often look up rents on their phone, then do serious planning on a laptop, so every feature had to work at every width.

- On phones (tested at 390px), the navbar collapses into a ☰ menu, and the city and life cards stack in one column.
- Choice cards switch from 3 side-by-side tiles to full-width rows, so the price and happiness effect stay readable.
- The comparison table scrolls sideways instead of breaking the layout.
- On a phone the live preview sits below the form, so I added a sticky navy bar at the bottom of the form. It always shows the budget status and money left over while you choose.
- At tablet width (768px), city cards use 2 columns. On desktop (1440px), they use 4 columns, and the Sim page puts the inputs on the left with a sticky live preview on the right.
- All charts resize with their containers.

**Accessibility.** A budgeting tool should work for everyone, and much of the information in the app is visual (charts, colored bars). I implemented the following accessibility features:

- *Screen reader users:* every choice card is a real radio button inside a `fieldset`/`legend`. Every chart has an HTML table with the same numbers, because a canvas cannot be read aloud. The stat bars use `role="progressbar"` with values and a text label. An `aria-live` region announces preview changes (debounced by 500ms, so it doesn't talk on every keystroke), each month's result (e.g. "Month 3: Your car broke down, −$600. Savings $1,240, happiness 58."), and the year-end title.
- *Keyboard-only users:* the whole game can be played from Explore to the year-end report without a mouse, with a skip link and a thick 3px teal `:focus-visible` outline. Arrow keys switch choice cards. The delete dialog uses `<dialog>`, moves focus inside, and returns it to the Delete button on cancel. Validation errors and the year-end report receive focus automatically.
- *Color-blind users:* every status uses text + icon + color together (❌ Over Budget, ⚠️ Tight, ✅ Comfortable, and ⚠️ on low stat bars), never color alone.
- *Users with vestibular disorders:* `prefers-reduced-motion` turns off the event-card pop, the bar transitions, and the chart animations.
- *Low-vision users:* the text colors were chosen for at least 4.5:1 contrast.

## Demo video (demo.mp4)

The video walks through, in order:

1. **Explore:** searching "tx" filters to Austin, then clearing the search and clicking "Start a Life Here" (styling, CityCard component, interactivity, navigation).
2. **Life Sim setup:** entering a name and clicking choice cards; the preview numbers and donut chart update instantly; then "Start Life" (ChoiceCard component, interactivity).
3. **Playing:** pressing "Next Month" 3 times, with event cards and the savings/happiness bars changing (interactivity).
4. **Persistence:** refreshing the page (F5); the month, savings, and month log are unchanged (advanced feature).
5. **IndexedDB:** DevTools → Application → IndexedDB → RealityCheckDB → lives, expanding a record's nested `history` (advanced feature: nested JSON-structured data).
6. **Responsive:** DevTools device mode switches to a phone width; the ☰ menu opens and goes to My Lives, which shows the saved life cards in one column. Then it switches back to desktop (responsive design, multiple pages, reading saves).
7. **Keyboard:** using only Tab and arrow keys on the Life Sim page, the choice cards change selection with a visible focus outline (accessibility).

### Additional features not shown in the video

Due to the demo video's time limit, I was unable to demonstrate the following two features. Both are implemented and available in the app:

- **Year-end results:** completing all 12 months reveals the final simulation results and awards a year-end title based on the player's financial outcomes and happiness.
- **Compare Lives:** users can compare 2–3 saved lives side by side through a comparison table, a grouped bar chart, and automatically generated conclusions. This allows users to explore how different cities and lifestyle choices affect their financial outcomes.

## Data sources & limitations

- **Rent:** HUD Fair Market Rents FY2027 (effective Oct 1, 2026), studio/1BR/2BR, entered by hand for 8 cities. FMRs are 40th-percentile *gross* rents (basic utilities included), not live listing prices. Cities in the same FMR area share the same numbers.
- **Food & transportation:** MIT Living Wage Calculator, "1 Adult, 0 Children", annual ÷ 12 (pages last updated Feb 15, 2026). Healthcare, internet, civic, and other categories are excluded.
- **Game settings (not real data):** lifestyle multipliers (food ×0.8/1.0/1.5, transport ×0.5/1.0/1.6), fun amounts ($100/$300/$700), random events, and happiness points. The app labels these as game settings.
- **Not modeled:** taxes (income is take-home), healthcare, buying a home, roommates. Only 8 cities.
