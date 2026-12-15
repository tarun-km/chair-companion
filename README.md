# Chair Companion

> Illustrated offline guides for self-measuring, maintaining and passing on wheelchairs, in Indian languages with voice, plus a simple donation board with NGO partners.

Part of the **[Open-Source Arena](https://github.com/tarun-km/opensource-arena)**: free, open-source tools that help disabled people live independently. Read [why this exists](ABOUT.md).

Status: **Build**: a real gap remains, and this project designs and builds the answer.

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
