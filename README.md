# Chair Companion

> Illustrated offline guides for self-measuring, maintaining and passing on wheelchairs, in Indian languages with voice, plus a simple donation board with NGO partners.

Part of the **[Open-Source Arena](https://github.com/tarun-km/opensource-arena)**: free, open-source tools that help disabled people live independently. Read [why this exists](ABOUT.md).

Status: **Build**: a real gap remains, and this project designs and builds the answer.

## The MVP

An offline web app that measures, matches and maintains. **Early version: not tested with disabled users, and not checked by a wheelchair professional.**

| Measure with a helper | Get the chair size | Find a used chair that fits |
|---|---|---|
| <img src="docs/screenshots/measure-thigh.png" width="240" alt="Left thigh length, step 3 of 8, with a drawing of a seated person and a measuring arrow from lower back to knee"> | <img src="docs/screenshots/size.png" width="240" alt="Your chair size: seat width 40.2 cm, seat depth 39.5 to 42.5 cm, footrest and backrest heights"> | <img src="docs/screenshots/chairs.png" width="240" alt="Used chairs list with size match labels and a note that examples are not real"> |

| Look after it | Something is wrong | In Hindi |
|---|---|---|
| <img src="docs/screenshots/care.png" width="240" alt="Care list with eight checks and when each is due"> | <img src="docs/screenshots/fix-stop.png" width="240" alt="The brake does not hold: stop using the chair"> | <img src="docs/screenshots/home-hindi.png" width="240" alt="Home screen in Hindi"> |

More screens: [home](docs/screenshots/home.png), [safety questions](docs/screenshots/safety.png), [when to stop](docs/screenshots/stop.png), [fit check](docs/screenshots/fit.png), [give a chair](docs/screenshots/offer.png), [partner desk](docs/screenshots/desk.png), [settings](docs/screenshots/settings.png), [very large text](docs/screenshots/large-text-kannada.png), [strong contrast](docs/screenshots/contrast-tamil.png), [desktop](docs/screenshots/desktop-home.png).

### Run the MVP

You need [Node.js](https://nodejs.org) 20 or newer. The app itself has no dependencies.

```
git clone -b mvp-v1 https://github.com/tarun-km/chair-companion.git
cd chair-companion
npm start
```

Open <http://localhost:4178>. After the first visit it also works offline.

Tests:

```
npm test
```

Full check in Chrome (journey, offline, accessibility, screenshots):

```
npm install
npm run check:ui
```

### What works

- Safety questions that stop self-measuring when there is a sore or the person cannot sit up alone
- Eight-step measuring guide with drawings, where two readings must agree within 1 cm
- Chair size in cm and inches, based on the WHO Basic level manual, with share and print
- Five-point check of whether a chair fits
- Eight care tasks with due dates, plus a calendar file so the phone reminds you
- "What is wrong?" help for nine problems
- Used chairs sorted by how well they fit, with the reason
- Give away a chair, partner review, and board file export
- English, Hindi, Kannada and Tamil, read-aloud, three text sizes, strong contrast, offline
- No account, no server, nothing sent unless you share it

### What is mock

- **All ten chairs on the board are invented examples**, and are marked "Example"
- **No partner organisation has joined.** The partner desk works on one device only. Publishing a chair to everyone means committing the exported file as `app/data/chairs.json`

### What is DRAFT

- **Sizing and care advice** needs review by a wheelchair professional. Rules, sources and our own assumptions are listed in [03-solution.md](docs/mvp/03-solution.md#sizing-rules-used-draft-until-a-wheelchair-professional-reviews-them)
- **Hindi, Kannada and Tamil** were machine-drafted and need native speakers. Everything is in one file: [app/strings.js](app/strings.js)

### Not built yet

- Photos and videos (the app uses drawings)
- Recorded voices: read-aloud needs a voice for that language on the phone
- A shared live board, and contact details for partners
- Testing on real low-end Android phones or with TalkBack

### How it was designed

[1. The problem](docs/mvp/01-problem.md) · [2. What exists](docs/mvp/02-landscape.md) · [3. Our solution](docs/mvp/03-solution.md)

The look takes direction from RonDesignLab's EHR and Luna case studies. All drawings are original. The [Urbanist](app/fonts/LICENSE-Urbanist.txt) font is under the SIL Open Font License.

## At a glance

| Metric | Value |
|---|---|
| Problems solved | 3 |
| Highest priority | 60/125 |
| Average severity / reach / feasibility | 3.0 / 4.0 / 4.7 (out of 5) |
| How well existing tools cover it | 2.0/5 on average (lower = bigger gap) |
| People it serves | Wheelchair user |
| India-specific problems | 0 of 3 |
| Estimated effort for v1 | M (1-3 months) |
| Problems backed by published sources | 3 of 3 (3 citations) |

## Who it is for

A first-time manual wheelchair user in rural or small-town India, with a family helper and a basic phone, far from any service workshop.

## The one job it must do flawlessly

Let the user and a helper measure for the right size, do basic maintenance (tyres, bearings, brakes) and find a used chair that fits.

## Version 1

- Helper-assisted measurement wizard with photos and size recommendation tied to WHO/ISWP guidance
- Illustrated maintenance guides with voice and short videos
- Maintenance reminders
- Used-chair listing board curated by NGO partners with size and condition fields
- Hindi/English plus 2 more languages, offline

**Deliberately not in v1:**

- Prescription or clinical fitting
- Payments
- Repair marketplace

## Usability bar (non-negotiable)

- Offline
- Pictorial and voice for low literacy
- Low data
- Clear when to see a professional

## How we will know it works

Success is measured with real users, not demos:

- 8 of 10 helpers produce measurements within 1 cm of a clinician's in testing
- 30 successful chair placements via partner NGOs in 6 months

## Why people will use it

Existing content is English PDF manuals; this is local, visual and phone-ready.

## What exists today, and the gap

| Problem | Best existing solution | Covers it | What is still missing |
|---|---|---:|---|
| MOB-093 Donating and matching used wheelchairs | Informal Facebook/WhatsApp groups, NGO loan banks, Wheelchair Foundation | 2/5 | No size/spec matching. |
| MOB-097 Wheelchair maintenance with no workshops nearby | WHO wheelchair maintenance manuals (English PDF), YouTube tutorials | 2/5 | No local-language illustrated guide for users. |
| MOB-099 Remote wheelchair measuring and sizing | ISWP measuring guides; clinics | 2/5 | No guided helper measurement tool. |

We only build where a real gap remains. If you know a free, working solution we missed, please open an issue: we would rather point people to it than duplicate it.

## Problems this project solves

Each row is also an open issue you can pick up.

| ID | Problem | Group | Severity | Reach | Feasibility | Priority | Existing solution covers it | Verdict |
|---|---|---|---:|---:|---:|---:|---:|---|
| [MOB-093](docs/problems/MOB-093.md) | Donating and matching used wheelchairs | Wheelchair user | 3/5 | 4/5 | 5/5 | **60**/125 | 2/5 | Build |
| [MOB-097](docs/problems/MOB-097.md) | Wheelchair maintenance with no workshops nearby | Wheelchair user | 3/5 | 4/5 | 5/5 | **60**/125 | 2/5 | Build |
| [MOB-099](docs/problems/MOB-099.md) | Remote wheelchair measuring and sizing | Wheelchair user | 3/5 | 4/5 | 4/5 | **48**/125 | 2/5 | Build |

Scores are 1 to 5 and are researcher judgements, not measurements. Priority = severity x reach x feasibility (max 125).

## How it reaches people

Wheelchair NGOs (Motivation, Mobility India), rehab centres, CBR workers, WhatsApp share.

## Technical direction

PWA with static content in GitHub, adapted from WHO Wheelchair Service Training Package and ISWP content under licence terms.

**Builds on or contributes to:**

- ISWP
- WHO wheelchair service training content

## Risks

Content licensing, marketplace cold start, safety of self-measurement.

## Validate with

Wheelchair service providers and CBR workers in two states.

## Citations

1. <https://www.who.int/news-room/releases/16-05-2022-almost-one-billion-children-and-adults-with-disabilities-and-older-persons-in-need-of-assistive-technology-denied-access--according-to-new-report>
2. <https://www.who.int/publications/i/item/9789240074521>
3. <https://www.who.int/publications/i/item/9789241503471>

Market context for assistive technology (prices, market sizes, WHO access figures) is in the hub: [market-context.md](https://github.com/tarun-km/opensource-arena/blob/main/research/market-context.md).

## Contributing

Everyone is welcome: fork this repo, create your own branch, and send a pull request. I am open to changes to anything here, including the scope and the design, as long as it serves the people this is for. If you live with the disability this project serves, your feedback matters most. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## Disclaimer

This project is at the research and design stage. The problem statements were researched with AI-assisted web research; unsourced entries and verdicts about existing tools are researcher judgement and may be wrong. It is not a medical device or an emergency service, and nothing here should be relied on for health or safety until it has been tested with real users and qualified professionals. Product names mentioned belong to their owners. Full disclaimer: [ABOUT.md](ABOUT.md#disclaimer-these-projects-belong-to-everyone).

## Licence

[MIT](LICENSE). Free for everyone, forever.
