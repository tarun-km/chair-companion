# Step 1: The problem

Covers [MOB-099](../problems/MOB-099.md) (measuring), [MOB-097](../problems/MOB-097.md) (maintenance) and [MOB-093](../problems/MOB-093.md) (used chairs).

## In the user's words

> I need a wheelchair, but nobody near me can measure me, so I will get whatever chair is available. If it is too wide or too deep, I slide, I cannot push it, and I may get a sore. When a tyre goes flat or a brake slips, the nearest workshop is hours away, and nobody has shown us what we can safely fix ourselves. Meanwhile chairs that would fit me sit unused in someone's storeroom, and their owner has no way to know my size. My brother can help me, but we need to be shown how, in our language, on his phone, without internet.

**One-line version:** a person far from any wheelchair service cannot tell which chair fits, keep it safe, or find a used one in their size.

**Who acts:** often the helper holds the phone and the tape. The person in the chair decides. The app speaks to both.

## What makes it hard

- Measuring looks simple but goes wrong easily: a slumped posture, a loose tape, only one leg measured.
- A wrong chair can cause harm, so the app must know when to stop and send people to a professional.
- "Available" is not "suitable". Donated chairs are often listed without any size.
- In one study of 12 older wheelchair and scooter users, none had been trained in maintenance ([Boccardi et al., 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9627462)).

## Related problems (diverge)

| # | Related problem, same people | Arena ID | In the MVP? |
|---|---|---|---|
| 1 | Measuring the body without a clinic visit | MOB-099 | **Yes** |
| 2 | Knowing which chair size those measurements mean | MOB-099 | **Yes** |
| 3 | Checking that a chair you already have fits | MOB-099 | **Yes** |
| 4 | Knowing when self-measuring is not safe | MOB-099 | **Yes** |
| 5 | Regular care: tyres, brakes, bearings, bolts, spokes | MOB-097 | **Yes** |
| 6 | Something broke: fix it, find a cycle shop, or stop using it? | MOB-097 | **Yes** |
| 7 | Remembering when care is due | MOB-097 | **Yes** |
| 8 | Finding a used chair that fits | MOB-093 | **Yes** |
| 9 | Passing on a chair with its size and condition recorded | MOB-093 | **Yes** |
| 10 | An NGO checking offers before they are listed | MOB-093 | **Partly**: works on one device, no shared server |
| 11 | Spotting pressure sores early | MOB-034 | No. Warnings only; see Skin and Body Care Log |
| 12 | Safe transfers to bed, toilet and car | MOB-022 | No |
| 13 | Preventing tips and falls | MOB-059 | No |
| 14 | Will this chair fit through my door? | MOB-079 | No. Good next step, since we know the chair size |
| 15 | Getting a free chair through a government scheme | MOB-066 | No. See Rights Navigator |
