export type SimulationSettings = {
  days: number;
  shiftHours: number;
  meanInterarrival: number;
  minService: number;
  maxService: number;
  waitThreshold: number;
  seed: number;
};

export type PatientRow = {
  day: number;
  number: number;
  arrival: number;
  serviceStart: number;
  serviceEnd: number;
  serviceDuration: number;
  wait: number;
  timeInClinic: number;
};

export type SimulationMetrics = {
  patients: number;
  days: number;
  averageWait: number;
  averageTimeInClinic: number;
  doctorUtilization: number;
  waitedOverThreshold: number;
  averageQueueLength: number;
  averagePatientsPerDay: number;
};

export type SimulationResult = {
  metrics: SimulationMetrics;
  rows: PatientRow[];
};

function createRandom(seed: number) {
  let state = seed >>> 0;

  return () => {
    // مولّد أرقام ثابت عشان نفس الإعدادات والـ seed يطلعوا نفس النتيجة.
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function exponentialMinutes(random: () => number, mean: number) {
  // بنستخدم التوزيع الأسي عشان نمثل وقت عشوائي بين وصول كل مريض والتاني.
  return -Math.log(1 - random()) * mean;
}

export function runSimulation(settings: SimulationSettings): SimulationResult {
  const random = createRandom(settings.seed);
  const shiftMinutes = settings.shiftHours * 60;
  const rows: PatientRow[] = [];
  let totalService = 0;
  let totalObservationTime = 0;
  let totalQueueArea = 0;

  for (let day = 1; day <= settings.days; day += 1) {
    let arrival = 0;
    let doctorFreeAt = 0;
    let patientNumber = 0;
    let dailyService = 0;
    let dailyWait = 0;

    while (true) {
      arrival += exponentialMinutes(random, settings.meanInterarrival);
      if (arrival >= shiftMinutes) break;

      patientNumber += 1;
      const serviceDuration = settings.minService + random() * (settings.maxService - settings.minService);
      const serviceStart = Math.max(arrival, doctorFreeAt);
      const serviceEnd = serviceStart + serviceDuration;
      const wait = serviceStart - arrival;

      rows.push({
        day,
        number: patientNumber,
        arrival,
        serviceStart,
        serviceEnd,
        serviceDuration,
        wait,
        timeInClinic: serviceEnd - arrival,
      });

      doctorFreeAt = serviceEnd;
      dailyService += serviceDuration;
      dailyWait += wait;
    }

    // اليوم بيتحسب لحد ما آخر مريض يخلص، حتى لو الكشف عدى ميعاد العيادة.
    const observationTime = Math.max(shiftMinutes, doctorFreeAt);
    totalService += dailyService;
    totalObservationTime += observationTime;
    totalQueueArea += dailyWait;
  }

  const count = rows.length;
  const average = (value: number) => (count ? value / count : 0);
  const waitTotal = rows.reduce((sum, row) => sum + row.wait, 0);

  return {
    rows,
    metrics: {
      patients: count,
      days: settings.days,
      averageWait: average(waitTotal),
      averageTimeInClinic: average(rows.reduce((sum, row) => sum + row.timeInClinic, 0)),
      doctorUtilization: totalObservationTime ? (totalService / totalObservationTime) * 100 : 0,
      waitedOverThreshold: count
        ? (rows.filter((row) => row.wait > settings.waitThreshold).length / count) * 100
        : 0,
      averageQueueLength: totalObservationTime ? totalQueueArea / totalObservationTime : 0,
      averagePatientsPerDay: count / settings.days,
    },
  };
}

export function formatClock(minutes: number) {
  const clockMinutes = 8 * 60 + minutes;
  const hour = Math.floor(clockMinutes / 60);
  const minute = Math.floor(clockMinutes % 60);
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}
