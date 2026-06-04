# Job Calendar

**Job Calendar** is a configurable scheduling and calendar widget for Mendix web apps. It renders any list of objects as events on a Day, Week, or Month calendar, with color coding, drag-and-drop rescheduling, resizing, search, and rich event tooltips — all driven directly from your domain model.

Built on the proven [FullCalendar](https://fullcalendar.io/) engine, it gives you a polished, interactive planning board for jobs, appointments, shifts, bookings, or any time-based records without writing custom JavaScript.

## Features

- **Three calendar views** — switch between Day, Week, and Month, with a configurable default view.
- **Data-source driven** — bind to any entity list; map Title, Start date, and End date attributes.
- **Per-event colors** — drive event background and border colors from hex-color attributes on your entity.
- **Drag & drop rescheduling** — move events to a new date/time; an *On event drop* action returns the new start and end dates so you can persist the change.
- **Resize to change duration** — stretch an event to update its duration; an *On event resize* action returns the new start and end dates.
- **Up to three extra attributes** — show additional fields (e.g. customer, location, status) on each event and in the tooltip, each with a custom display label.
- **Built-in search** — an optional search box filters events by title and the additional attributes.
- **Workdays / working-days filtering** — show Monday–Friday only and toggle weekend visibility.
- **Date-range header** — optionally display the current visible date range in the toolbar.
- **Click action** — an *On event click* microflow/nanoflow runs with the clicked event's object as context.

## Typical usage scenario

- Field-service or job scheduling — visualize and reschedule technician jobs across the week.
- Resource and shift planning — drag shifts between days and resize to adjust hours.
- Appointment and booking management — let users browse appointments by day/week/month and open details on click.
- Any time-boxed records (tasks, reservations, maintenance windows) that benefit from a visual calendar.

## Prerequisites / Dependencies

- Mendix Studio Pro (Mendix 9.x or higher recommended).
- Supported platform: **Web**.
- The widget bundles its rendering engine (FullCalendar); no extra modules are required.

## Configuration

In Studio Pro, drop the **Job Calendar** widget inside a data context (e.g. a data view or page with the calendar entity available), then configure the property groups below.

### Data source

| Property | Required | Type | Description |
|---|---|---|---|
| Data source | Yes | Data source (list) | The list of objects to render as calendar events. |
| Title | Yes | String attribute | Text shown as the event title. |
| Start date | Yes | DateTime attribute | Event start date and time. |
| End date | Yes | DateTime attribute | Event end date and time. |
| Color | No | String attribute | Event background color as a hex code (e.g. `#3174ad`). |
| Border Color | No | String attribute | Event border color as a hex code. |

### Additional Attributes

Show up to three extra fields on each event and in its tooltip. For each, you can set a friendly display label; if left blank, the attribute's own caption is used.

| Property | Type | Description |
|---|---|---|
| Attribute 1 | String attribute | First additional attribute to display. |
| Attribute 2 | String attribute | Second additional attribute to display. |
| Attribute 3 | String attribute | Third additional attribute to display. |
| Attribute 1 Display Name | String | Label shown for Attribute 1. |
| Attribute 2 Display Name | String | Label shown for Attribute 2. |
| Attribute 3 Display Name | String | Label shown for Attribute 3. |

### Display

| Property | Type | Default | Description |
|---|---|---|---|
| Default view | Enum (Day / Week / Month) | Week | Initial calendar view on load. |
| Workdays Filter | Boolean | false | Enables workday-based filtering of the visible days. |
| Show Week Days Only | Boolean | true | When the workdays filter is on, controls whether weekdays-only is the default. |
| Enable search | Boolean | true | Shows a search box that filters events by title and additional attributes. |
| Enable Resize | Boolean | false | Allows events to be resized to change their duration (used together with drag & drop). |
| Enable Drag And Drop | Boolean | false | Allows events to be dragged to a new date/time. |
| Show working days only by default | Boolean | false | Shows Monday–Friday only in week view. |
| Show Date Range | Boolean | true | Displays the current visible date range in the toolbar. |

### Events

| Property | Required | Description | Return variables |
|---|---|---|---|
| On event click | Yes | Action (microflow/nanoflow) executed when an event is clicked. Receives the event object as context. | — |
| On event drop | No | Triggered when an event is dragged to a new date/time. | `New Start Date` (DateTime), `New End Date` (DateTime) |
| On event resize | No | Triggered when an event's duration is changed by resizing. | `New Start Date` (DateTime), `New End Date` (DateTime) |

## Usage

1. Create or open a page that has access to your calendar entity (e.g. via a data view or a page parameter).
2. Add the **Job Calendar** widget.
3. Set the **Data source** to your list of events and map **Title**, **Start date**, and **End date**.
4. (Optional) Map **Color** / **Border Color** to hex-color attributes for per-event styling.
5. (Optional) Add up to three **Additional Attributes** and set their display names.
6. Choose the **Default view** and toggle the **Display** options you need (search, working-days, date range).
7. Configure **On event click** to open a details page or run logic for the selected event.
8. To enable rescheduling, turn on **Enable Drag And Drop** (and **Enable Resize** for duration changes) and implement **On event drop** / **On event resize** to persist the returned `New Start Date` and `New End Date` onto your object.

## Tips

- Hex colors must include the leading `#` (e.g. `#FF8800`). Invalid values fall back to the default event color.
- The search box matches against the event title and the additional attributes, so map the fields users are most likely to search by.
- In the *On event drop* / *On event resize* microflows, assign the returned `New Start Date` / `New End Date` to your entity and commit to make the change permanent.

## Limitations

- Supported on the **Web** platform only (not native mobile).
- Drag-and-drop and resize update the calendar visually; persisting the change to the database is the responsibility of your *On event drop* / *On event resize* logic.
- Color and border-color attributes expect valid hex color codes (e.g. `#3174ad`); invalid values fall back to a default color.

## Frequently asked questions

**Does it work on native mobile?** No — the widget supports the Web platform only.

**Why didn't my dragged event stay in its new slot after a refresh?** The widget reports the new dates via the *On event drop* action; you must persist them (set + commit) in your own logic.

## Issues, suggestions and feature requests

Please raise issues at https://github.com/felixrajavictor/JobCalendar/issues

## Development and contribution

1. Install NPM package dependencies by using: `npm install`. If you use NPM v7.x.x, which can be checked by executing `npm -v`, execute: `npm install --legacy-peer-deps`.
1. Run `npm start` to watch for code changes. On every change:
    - the widget will be bundled;
    - the bundle will be included in a `dist` folder in the root directory of the project;
    - the bundle will be included in the `deployment` and `widgets` folder of the Mendix test project.
