# Family Organizer

A local-first Home Assistant integration and touch-friendly family dashboard.
It provides nine pages modeled on a Cozi-style family organizer: Today, Calendar,
Shopping, To Do, Meals, Chores, Journal, Birthdays, and Settings.

## Highlights

- Today dashboard: agenda, upcoming events, meals, shopping, to-dos, chores,
  latest journal moment and upcoming birthday callouts in one view
- Month/week/day calendar, RFC 5545 recurrence, and timezone-aware ICS/CalDAV sync
- Push notifications per event and chore, sent to the device of the people involved
  and/or a family device, plus an optional daily agenda and a
  `family_organizer_reminder` event for automations
- Calendar export as `.ics` from the toolbar or the authenticated
  `/api/family_organizer/calendar.ics` subscription endpoint
- Calendars of other Home Assistant integrations (Google, CalDAV, Local Calendar, waste
  collection) in the family calendar, editable as far as they allow it
- Notification buttons to check off a chore or be reminded later
- Chores from automations (`add_chore`) and NFC tags that check off a chore
- Dashboard cards for the calendar, meals and chores of everyone or one person
- Recipe import from any web page that publishes schema.org recipe data
- Recipe images downloaded once and stored locally in Home Assistant
  (`<config>/family_organizer/recipe_images/`, included in backups)
- The ten most recently added recipes on the Meals page, plus a recipe book you
  can leaf through page by page, with a chapter per category
- Multiple shopping lists with merging and Home Assistant todo entities; add items by
  name and quantity, check them off in place, and use the list's remove-checked
  icon to permanently delete checked items (including those hidden by a person filter)
- Offers of Dutch supermarkets below the items on your shopping lists: turn them on per list and choose your shops.
  Misspelled items ("jogurt") get a suggestion, with an AI task of Home Assistant as a safety net if you have one.
  The offers are collected by [Bonusscanner](https://github.com/Siebekoo/bonusscanner); nothing is downloaded until a list has offers turned on
- Separate To Do lists (packing, projects, errands) with due dates and assignees,
  also exposed as Home Assistant todo entities
- Breakfast/lunch/dinner planning across a horizontally swipeable seven-day view
- Recipe ingredients have separate quantity, unit and name fields. The recipe unit
  preference converts known mass and volume units in recipes and when sending them
  to shopping lists; unrecognised units are kept. Imperial volume uses US customary
  measures (including US cups and fluid ounces), without guessing ingredient density.
- Recipe serving scaling and selectable ingredients routed to any shopping list
- Scheduled chores and week/month competitions with per-person avatars
- Family journal with dated entries, tagged family members and photo URLs
- Contacts with an address that you can choose as the location of an event, and birthday
  countdowns for contacts and family members
- Events from a photo of a letter or flyer, read by a local (Ollama) or cloud AI
- Albert Heijn (optional, not official): reads your own receipts, online orders, shopping list and bonus, with what you spend per month and per
  kind and a search in all receipts. It never orders or changes anything there. Only for parents, unless you allow it per person
- Finance (optional): your own [Actual Budget](https://actualbudget.org) on a page with accounts, income and spending per month, transactions to sort,
  the budget per category and the receipts that belong to a payment. Changes go to Actual right away; new transactions come from your bank by way of Actual.
  The household and everybody with an account have a button, categories and a budget of their own; who can open the accounts of a person is up to that
  person, with a PIN or password if wanted. Give joint payments and lines of a receipt a name, and see per year what was paid for everybody.
  Only for parents, unless you allow it per person. Uses [actualpy](https://github.com/bvanelli/actualpy), which is installed when you connect Actual
- Analysis (with Finance): months and years next to each other, a diagram of where the money flows, how much of a difference comes from higher prices
  (consumer price index of Statistics Netherlands, CBS, CC BY 4.0), and your spending next to a household like yours with the amounts of Nibud that you fill in.
- Running out (optional): learns how often you buy something and asks a week ahead whether it is almost gone
- Photo frame with the time and next events for a tablet that nobody uses, on or off for each user or device
- Travel notifications that tell when to leave, with preparation time and the driving
  time from Waze or a fixed travel time
- Home Assistant users mapped to `parent_admin`, `parent`, or `child`
- Per-person capability overrides plus creator/assignee ownership checks
- Live websocket updates after UI, service, todo-entity, and calendar-sync changes
- Light, dark or the same as Home Assistant, six color themes or the theme of Home Assistant itself (also one you installed),
  and the menu at the left, right, top or bottom
- Kiosk mode for each device: the menu of Home Assistant is hidden, the button Home Assistant brings it back, and after a
  minute without touching the screen it goes away again (Home Assistant 2026.1 or newer)
- Baby cam: switch it on in the settings of Family Home. A bright button BABYcam at the top right opens the live picture
  and sound of one camera. When no picture comes in for more than 20 seconds it beeps and says so in red. Home Assistant and the
  photo frame stay away until it is stopped. The device has to stay on, with the page open.
- Doorbell: when somebody rings, the live picture of the doorbell fills the screen, on every page of Family Home and Family
  Organizer and over the photo frame. Works with a Reolink doorbell and with every doorbell event of Home Assistant; the camera
  is found by itself. Each device chooses whether it does this, which camera and how long.
- A bar at the top of every page, wherever the menu is: the time and the date, what is going on in the house (a washing
  machine with the time to go, a room with bad air, the alarm) from Family Home, and the weather, doors and windows, the
  temperature inside and the climate
- A sensor with the tasks of today (`sensor.family_tasks_today`), next to the agenda of today, for dashboards and Family Home
- Shares its look with [Family Home](https://github.com/Mortyr92/family-home), the house side of Home Assistant, when both are installed
- Works together with [Sweet Home](https://github.com/mousawm/sweet-home), the 3D house dashboard: buttons to go from
  one to the other when it is installed
- Cozi-inspired navigation, warm quick-add controls and family-color calendars,
  with original code and Family Organizer identity (not affiliated with Cozi)

## Screens

![Family Organizer calendar dashboard â€” demo fixtures](docs/screenshots/fixture-calendar-desktop.png)

[Mobile calendar](docs/screenshots/fixture-calendar-mobile.png)

| Groceries & seven-day meals | Chores & points |
| --- | --- |
| ![Shopping demo](docs/screenshots/fixture-groceries.png) | ![Chores demo](docs/screenshots/fixture-chores.png) |

| Recipe box | Settings & permissions |
| --- | --- |
| ![Recipe demo](docs/screenshots/fixture-recipes.png) | ![Settings demo](docs/screenshots/fixture-settings.png) |

![Today with tabs at the top and the Northern lights colors](docs/screenshots/sweet-home-today.png)

![Other color themes](docs/screenshots/sweet-home-themes.png)

![Lists with tabs at the top](docs/screenshots/sweet-home-lists.png)

Screenshots are labeled demonstration fixtures, not a live Home Assistant
installation or real family data.

The responsive panel uses the Home Assistant theme and card variables. Desktop
views show dense calendars and leaderboards; narrow screens turn navigation,
calendar days, and meal slots into native horizontal scroll/swipe tracks.
Create and edit forms open in keyboard-accessible dialogs. Date selection opens
the day agenda; the date's add control creates an event for that day. Event
details provide edit and duplicate actions when your permissions allow them.

Design references: Cozi's public [new web quick start](https://www.cozi.com/getting-started-with-new-cozi-web/),
[calendar guide](https://www.cozi.com/calendar/),
[web guide](https://www.cozi.com/getting-started-with-cozi-on-the-web/) and
[media kit](https://www.cozi.com/press-media-kit/). The navigation, orange add
control, readable event times and family colors are inspired by those guides;
proprietary artwork and service integrations are not included.
The official guide's sidebar, orange quick-add, event times, family colors and
event detail/duplicate flow informed this implementation. Direct reference-page
and image access failed in the implementation sandbox, so this is not a
pixel-perfect screenshot comparison or a reproduction of Cozi's assets.

| Today | Calendar | Shopping and Meals | Chores |
| --- | --- | --- | --- |
| Family overview for the current day | Month/week/day switcher, recurrence, day details | List/store routing, weekly planner and three daily meal slots | Scheduling and week/month ranking |

| To Do | Journal | Birthdays | Settings |
| --- | --- | --- | --- |
| Multiple task lists, due dates, assignees | Dated family moments with photos | Countdown and age per family member | People, birthdays, avatars, roles, and theme |

## Install

### HACS

Add `https://github.com/Mortyr92/family-organizer` as a custom **Integration**
repository, install **Family Organizer**, restart Home Assistant, then use
**Settings â†’ Devices & services â†’ Add integration**.

### Manual

Copy `custom_components/family_organizer` into the matching directory under the
Home Assistant configuration directory, restart, and add the integration.

## Update an existing installation to 0.6.3

**No uninstall, reconfiguration, or data reset is required.** The integration
domain, config entries, entities, storage keys and storage version remain
unchanged. Existing people, lists, events, recipes, chores, permissions and
auto/light/dark settings are retained. An earlier notify service becomes the family device.

1. Create a Home Assistant backup including configuration and `.storage`.
2. Once the owner publishes **v0.6.3**, open
   Organizer â†’ Update/Redownload** and select that release.
3. **Restart Home Assistant** (reloading the integration alone does not replace
   already-loaded frontend code).
4. Reload open dashboard tabs or the companion app. The panel URL includes the
   release version to avoid the previous bundle's cache. If a stale page persists,
   hard-refresh your browser or clear the companion app frontend cache.

Manual fallback: download `family_organizer.zip` from the release, stop Home
Assistant, and replace only `<config>/custom_components/family_organizer/`
with its extracted contents (`manifest.json` should be directly in that folder).
Do **not** remove the config entry, entities or `.storage/family_organizer.*`
files. Restart Home Assistant and reload the frontend. Restore your backup if
you need to roll back both code and data.

A pull request is **not yet an installable HACS release**. The owner must merge
this PR into `main`, then tag that merged commit `v0.6.3`.
workflow checks matching manifest/frontend versions and a reproducible bundle,
then publishes the integration ZIP used by HACS. Review the workflow result and
release asset before offering the update. No tag or release is published by this
implementation task. Release notes: [0.6.3](docs/release-0.6.3.txt),
[0.6.2](docs/release-0.6.2.txt),
[0.6.1](docs/release-0.6.1.txt),
[0.6.0](docs/release-0.6.0.txt),
[0.5.4](docs/release-0.5.4.txt),
[0.5.3](docs/release-0.5.3.txt),
[0.5.2](docs/release-0.5.2.txt),
[0.5.1](docs/release-0.5.1.txt),
[0.3.1](docs/release-0.3.1.txt).

## Configuration and calendar providers

Calendar connection data is optional. In **Settings â†’ Devices & services â†’
Family Organizer â†’ Configure**, choose ICS or CalDAV and set the URL, optional
username/password, and polling interval (5â€“1440 minutes). Credentials stay in
the Home Assistant config entry and are never returned over websocket.

Dashboard settings cover day-overview side/collapse, week start, 12/24-hour
time, default calendar view and grocery list, meal-slot names, managed stores,
week/month competition default, language, people, exact roles, and all granular
capability overrides.

### Home Assistant calendars

Choose calendars in **Settings > Choose calendars**. Events from 62 days back to 400 days
ahead are read every 15 minutes and when the calendar changes. What you can edit depends
on the integration: Local Calendar allows everything, Google adding and deleting, CalDAV
only adding. The text and time of a whole series are changed in the calendar itself.

### Photo to event

This needs Home Assistant 2025.8 or newer and an AI task that accepts images. For a local
AI, run Ollama with a model that can look at images, add the **Ollama** integration in Home
Assistant and create an AI task in it. Choose it in **Settings > AI for photos**. The photo
is made smaller, sent to that AI and deleted afterwards. Always check the dates: models
make mistakes, small local ones more often.

### Reminders, export and sensors

- Install the Home Assistant app on each phone or tablet, sign in and allow
  notifications. Then choose a device per person and the family device in
  **Settings > Notifications** and press **Test**.
- Tick **Send a notification** in an event or chore, and choose when and to whom.
  All-day events use a day and a time; chores use a time on the days they are planned.
- Without a person or device, a notification goes to the family device. If no device
  can be reached, it is shown in Home Assistant. Private items are not sent to the
  family device unless you choose it.
- For automatic travel times, add the **Waze Travel Time** integration to Home Assistant once
  (any destination will do). The home location and the address of the event are sent to
  Waze. Traffic is checked again shortly before you have to leave. A travel time that is
  filled in for an event or contact is used instead.
- Buttons work only while the phone can reach Home Assistant. They stop working at midnight
  or when the chore is done. If a chore belongs to several people, the button on a family
  device opens the organizer, so you can choose who did it.
- Reminders fire `family_organizer_reminder` on the event bus with the event
  title, start, location and people, so automations can announce them.
- **Export .ics** on the calendar downloads the shared calendar; calendar apps
  can also subscribe to `/api/family_organizer/calendar.ics` using a
  long-lived access token (optional `?person=<id>` filters by family member).
- `sensor.family_agenda_today` reports today's event count and lists the events
  as attributes for Lovelace cards.

### Apple iCloud

1. Create an app-specific password at `account.apple.com`.
2. Use the Apple ID as username and that app-specific password as password.
3. Supply the calendar's CalDAV collection URL. Do not use the normal Apple ID password.

### Proton Calendar

Proton does not provide a public CalDAV endpoint. Use Proton Calendar through
the locally running Proton Mail Bridge when that Bridge/version exposes a
compatible local endpoint, or export/publish the calendar and configure its
read-only ICS URL. Treat a published URL as a secret.

## Roles and privacy

Users must be linked through `Person.user_id`; legacy `ha_user_id` records are
migrated. Unlinked non-admin users are denied. Home Assistant admins always act
as `parent_admin`. Role presets initialize the exact capability matrix, while
explicit per-person checkbox overrides are authoritative. Own-calendar and
assigned-chore operations enforce the linked person ID.

Settings and the management of chores and prizes ask for the PIN of a parent.
A device signed in with an administrator's account (a Home Assistant
administrator, or a family member with the role `parent_admin`) opens them
without a PIN.

## Services

- `family_organizer.add_grocery_item`: name, quantity/unit, notes, list, store, and assignee
- `family_organizer.add_grocery`: legacy alias
- `family_organizer.add_event`: title, start/end, all-day flag, people, and details
- `family_organizer.complete_chore`: title or ID of the chore, and optionally the name or ID
  of the person that gets the points
- `family_organizer.add_chore`: adds a one-time chore and notifies the person; while the
  same chore is still open, no second one is added
- `family_organizer.sync_calendar`: request an immediate sync

Service calls made by a user enforce the same permissions as the panel. Automations
that run without a user (a time or state trigger) are allowed to use every service.
Times without an offset are read in Home Assistant's own time zone.

Example: a chore when the washing machine is done.

```yaml
triggers:
  - trigger: numeric_state
    entity_id: sensor.washing_machine_power
    below: 5
    for: "00:03:00"
actions:
  - action: family_organizer.add_chore
    data:
      title: Hang up the laundry
      person: Alex
      description: The washing machine is done
```

## Dashboard cards

Add them from the card picker, or in YAML. `person` (ID) and `days` are optional; the
visual editor lists the family members. `family-organizer-list` is the list view of the
calendar; in a sections dashboard it scrolls when you give it a fixed height.

```yaml
type: custom:family-organizer-list   # or family-organizer-today, -meals, -chores
person: 1a2b3c
```

## Development

```bash
python -m pip install caldav==3.3.0a1 icalendar==6.3.1 pytest==9.1.1
pytest -q
# Tests inside a real Home Assistant, in a separate environment (Python 3.13):
python -m venv .venv
.venv/bin/pip install caldav==3.3.0a1 icalendar==6.3.1 ical==13.2.0 pytest-homeassistant-custom-component==0.13.316
.venv/bin/python -m pytest -q -c tests_ha/pytest.ini tests_ha
cd frontend
npm ci
npm run typecheck
npm test
npm run build
cd ..
git diff --exit-code -- custom_components/family_organizer/panel/family-organizer-panel.js
```

The generated
`custom_components/family_organizer/panel/family-organizer-panel.js` is committed,
so production installations do not require Node.js. The final command confirms
that a clean frontend build reproduces the committed bundle without changes.

Optional browser checks use an existing Chromium installation (`CHROMIUM` can
select its executable). `npm run test:browser` exercises the labeled, in-memory
websocket fixture; it does not connect to Home Assistant. Additional Playwright
checks run when that package is already available (set `PLAYWRIGHT_MODULE` to
its module path if needed); no production or test dependency is added.
`CAPTURE_SCREENSHOTS=1 npm run test:browser` also refreshes the fixture gallery
when Playwright is available.

### Release validation boundaries

The 0.5.1 backend unit/stub suite passes (36 tests), including storage/settings
preservation, reminder timing and agenda formatting, ICS export round-trips,
schema.org recipe import, modern and legacy panel registration, reload
idempotence, permission context and release ZIP layout. The official hassfest
container previously reported zero invalid integrations.

The official HACS action was attempted locally but requires a GitHub token not
available to that process. The repository's HACS/hassfest Actions checks still
need approval/execution on this PR. These results are not a live Home Assistant,
CalDAV provider or companion-app end-to-end test.
