# CareQueue clinic simulation

A small Next.js app for the CS413 single-server queue project. The model represents one doctor serving walk-in patients in first-come, first-served order.

## Run it

Install Node.js 20.9 or newer, then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Use `npm run build` to make a production build.

## Model and measures

- Patient interarrival times use an exponential distribution with the entered mean.
- Consultation times use a uniform distribution between the entered minimum and maximum.
- Only patients who arrive during the shift enter that day's queue. Everyone who arrives is served, even if the last consultation ends after closing.
- The seeded random generator makes the initial example repeatable. Pressing **Run simulation** changes the seed for a fresh run.
- Average waiting time is service start minus arrival. Time in clinic is service end minus arrival.
- Doctor utilization is total consultation time divided by observed time from opening through the end of the last consultation (or closing, whichever is later).
- Long waits are waits strictly greater than the selected threshold.
- Average queue length is total patient waiting time divided by total observed time. This is the time-weighted queue average.

The inputs are examples for a class project, not measured clinic data. Change them to match a scenario your team can explain.

## Team roles and folder structure

The three contributors can work in parallel on separate files, then review the full project together before the discussion.

| Member | Main responsibility | Files |
| --- | --- | --- |
| 1 — Model and inputs | Explain assumptions/distributions; implement and document the queue calculations. | `src/lib/simulation.ts` |
| 2 — Interface | Build the English controls, results cards, and patient schedule; connect controls to the simulation. | `src/components/ClinicSimulator.tsx`, `src/app/page.tsx`, `src/app/layout.tsx` |
| 3 — Design and handoff | Own responsive styling, project setup, run instructions, and the final presentation/demo flow. | `src/app/globals.css`, `package.json`, `tsconfig.json`, `README.md` |

```text
clinic-queue-simulation/
├── src/
│   ├── app/
│   │   ├── globals.css          # شكل الواجهة والـ responsive layout
│   │   ├── layout.tsx           # إعداد الصفحة والـ metadata
│   │   └── page.tsx             # الصفحة الرئيسية
│   ├── components/
│   │   └── ClinicSimulator.tsx  # المدخلات والنتايج وجدول المرضى
│   └── lib/
│       └── simulation.ts        # منطق الطابور ومقاييس الأداء
├── eslint.config.mjs
├── next-env.d.ts
├── package.json
├── README.md
└── tsconfig.json
```

## Suggested demo

Run the initial 100-day scenario, note the waiting time and utilization, then change the average time between arrivals (for example, from 20 to 15 minutes) and run again. Explain how more frequent arrivals affect congestion. These values are demonstration assumptions; label them clearly if you present them as an example.
