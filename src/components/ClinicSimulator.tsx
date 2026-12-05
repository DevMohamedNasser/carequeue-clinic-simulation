"use client";

import { useMemo, useState } from "react";
import { formatClock, runSimulation, type SimulationSettings } from "@/lib/simulation";

const initialSettings: SimulationSettings = {
  days: 100,
  shiftHours: 8,
  meanInterarrival: 20,
  minService: 10,
  maxService: 25,
  waitThreshold: 15,
  seed: 413,
};

function MetricCard({ label, value, suffix, detail }: { label: string; value: string; suffix?: string; detail: string }) {
  return (
    <article className="metric-card">
      <p className="metric-label">{label}</p>
      <p className="metric-value">{value}<span>{suffix}</span></p>
      <p className="metric-detail">{detail}</p>
    </article>
  );
}

export default function ClinicSimulator() {
  const [settings, setSettings] = useState(initialSettings);
  const [hasRun, setHasRun] = useState(false);
  const result = useMemo(() => runSimulation(settings), [settings]);
  const recentPatients = result.rows.filter((row) => row.day === 1).slice(0, 12);

  function updateSetting<K extends keyof SimulationSettings>(key: K, value: number) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function runAgain() {
    // تغيير الـ seed بيشغّل تجربة عشوائية جديدة بنفس باقي الإعدادات.
    setSettings((current) => ({ ...current, seed: current.seed + 1 }));
    setHasRun(true);
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="CareQueue home">
          <span className="brand-mark">+</span><span>carequeue</span>
        </a>
        <span className="course-tag">CS413 · Queueing simulation</span>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="live-dot" /> SINGLE DOCTOR CLINIC</p>
          <h1>A calmer clinic<br />starts with <em>good data.</em></h1>
          <p className="hero-description">Simulate patient arrivals, doctor service times, and waiting room performance across a typical clinic day.</p>
          <div className="hero-note"><span>↗</span><span>One doctor · First come, first served · Minutes</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-cross">+</div>
          <div className="doctor-card"><span className="doctor-avatar">DR</span><span><b>Doctor</b><small>Available for next patient</small></span><span className="status-dot" /></div>
          <div className="patient-pill pill-one"><span className="mini-avatar coral">AM</span><span>Patient 04</span><small>Waiting · 08 min</small></div>
          <div className="patient-pill pill-two"><span className="mini-avatar mint">LK</span><span>Patient 05</span><small>In consultation</small></div>
          <div className="hero-caption">TODAY’S FLOW <span>↗</span></div>
        </div>
      </section>

      <section className="simulator-section" aria-labelledby="sim-title">
        <div className="section-heading">
          <div><p className="eyebrow">YOUR SIMULATION</p><h2 id="sim-title">Set the clinic up</h2></div>
          <span className="run-count">{settings.days} simulated days</span>
        </div>
        <div className="simulator-grid">
          <section className="settings-panel">
            <div className="panel-title"><span className="panel-icon">☷</span><div><h3>Clinic settings</h3><p>Adjust the inputs, then run your simulation.</p></div></div>
            <div className="fields-grid">
              <label className="field"><span>Simulation days</span><span className="input-wrap"><input type="number" min="1" max="365" value={settings.days} onChange={(event) => updateSetting("days", Number(event.target.value))} /><small>days</small></span><small className="field-help">Number of clinic days to simulate</small></label>
              <label className="field"><span>Clinic shift</span><span className="input-wrap"><input type="number" min="1" max="16" value={settings.shiftHours} onChange={(event) => updateSetting("shiftHours", Number(event.target.value))} /><small>hours</small></span><small className="field-help">Length of each working day</small></label>
              <label className="field"><span>Average time between arrivals</span><span className="input-wrap"><input type="number" min="1" max="240" value={settings.meanInterarrival} onChange={(event) => updateSetting("meanInterarrival", Number(event.target.value))} /><small>minutes</small></span><small className="field-help">Mean of the exponential arrival distribution</small></label>
              <div className="field"><span>Service time range</span><div className="range-inputs"><label className="input-wrap"><input aria-label="Minimum service time" type="number" min="1" max={settings.maxService} value={settings.minService} onChange={(event) => updateSetting("minService", Math.min(Number(event.target.value), settings.maxService))} /><small>min</small></label><span className="range-divider">to</span><label className="input-wrap"><input aria-label="Maximum service time" type="number" min={settings.minService} max="240" value={settings.maxService} onChange={(event) => updateSetting("maxService", Math.max(Number(event.target.value), settings.minService))} /><small>min</small></label></div><small className="field-help">Uniformly distributed consultation time</small></div>
              <label className="field"><span>Long wait threshold</span><span className="input-wrap"><input type="number" min="0" max="240" value={settings.waitThreshold} onChange={(event) => updateSetting("waitThreshold", Number(event.target.value))} /><small>minutes</small></span><small className="field-help">Waits above this count as long</small></label>
            </div>
            <div className="panel-footer"><span>● Simulation uses random arrivals and service times</span><button className="run-button" onClick={runAgain}>Run simulation <span>↗</span></button></div>
          </section>

          <aside className="assumptions-panel">
            <div className="assumptions-icon">✳</div><p className="eyebrow">THE MODEL</p><h3>Simple by design.</h3>
            <p className="assumptions-copy">A single doctor sees patients in arrival order. The clinic has no appointments, priority patients, or walk-outs.</p>
            <div className="assumption-row"><span>01</span><p>Patient arrivals follow an exponential distribution.</p></div>
            <div className="assumption-row"><span>02</span><p>Consultation times follow a uniform distribution.</p></div>
            <div className="assumption-row"><span>03</span><p>Patients arriving during the shift are served, even if the clinic runs late.</p></div>
          </aside>
        </div>
      </section>

      <section className="results-section" aria-labelledby="results-title">
        <div className="section-heading results-heading"><div><p className="eyebrow">{hasRun ? "SIMULATION COMPLETE" : "SAMPLE RUN · SEED 413"}</p><h2 id="results-title">Your clinic at a glance</h2></div><span className="result-badge"><span /> {result.metrics.patients.toLocaleString()} patients simulated</span></div>
        <div className="metrics-grid">
          <MetricCard label="Average waiting time" value={result.metrics.averageWait.toFixed(1)} suffix=" min" detail="From arrival until the doctor is free" />
          <MetricCard label="Time in clinic" value={result.metrics.averageTimeInClinic.toFixed(1)} suffix=" min" detail="Average wait plus consultation" />
          <MetricCard label="Doctor utilization" value={result.metrics.doctorUtilization.toFixed(1)} suffix="%" detail="Share of observed time spent consulting" />
          <MetricCard label="Long waits" value={result.metrics.waitedOverThreshold.toFixed(1)} suffix="%" detail={`Patients waiting over ${settings.waitThreshold} minutes`} />
          <MetricCard label="Average queue length" value={result.metrics.averageQueueLength.toFixed(2)} suffix=" patients" detail="Time-weighted patients waiting" />
          <MetricCard label="Patients per day" value={result.metrics.averagePatientsPerDay.toFixed(1)} detail={`Across ${settings.days} simulated clinic days`} />
        </div>
      </section>

      <section className="table-section" aria-labelledby="table-title">
        <div className="section-heading table-heading"><div><p className="eyebrow">A LOOK INSIDE</p><h2 id="table-title">Patient schedule</h2></div><span className="table-caption">First 12 patients · Day 1</span></div>
        {recentPatients.length ? <div className="table-scroll"><table><thead><tr><th>Patient</th><th>Arrival</th><th>Service starts</th><th>Service ends</th><th>Service time</th><th>Wait</th><th>Time in clinic</th></tr></thead><tbody>{recentPatients.map((row) => <tr key={`${row.day}-${row.number}`}><td><span className="patient-number">{String(row.number).padStart(2, "0")}</span> Patient {String(row.number).padStart(2, "0")}</td><td>{formatClock(row.arrival)}</td><td>{formatClock(row.serviceStart)}</td><td>{formatClock(row.serviceEnd)}</td><td>{row.serviceDuration.toFixed(1)} min</td><td><span className={row.wait > settings.waitThreshold ? "wait-chip wait-high" : "wait-chip"}>{row.wait.toFixed(1)} min</span></td><td>{row.timeInClinic.toFixed(1)} min</td></tr>)}</tbody></table></div> : <p className="empty-state">No patients arrived in this simulation. Try a longer shift or a shorter time between arrivals.</p>}
        <p className="table-footnote">Clock times start at 08:00. Patients who arrive before closing are included, even if their consultation ends after closing.</p>
      </section>

      <footer className="page-footer"><a className="brand footer-brand" href="#top"><span className="brand-mark">+</span><span>carequeue</span></a><span>CS413 · Single-server queue simulation</span><a href="#sim-title">Back to settings ↑</a></footer>
    </main>
  );
}
