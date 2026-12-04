export const SAFE_READINGS = {
  gasLevel: 115, gasStatus: 'Normal', mq7: 12, mq7status: 'Normal',
  humidity: '54%', temperature: '25.8°C', door: 'CLOSED', servoState: 'LOCKED',
  fan: 'OFF', light: 'OFF', pump: 'OFF', pir: 'Inactive', water: '18 cm',
  rfidid: 'E4:90:A1:2C', rfidstatus: 'Authorized',
};

/** Where each reading lives in the Realtime Database. */
export const PATHS = {
  gasLevel: 'GasSensorMQ2/GasLevel', gasStatus: 'GasSensorMQ2/GasStatus',
  mq7: 'GasSensorMQ7/GasLevel', mq7status: 'GasSensorMQ7/GasStatus',
  humidity: 'DHT11/Humidity', temperature: 'DHT11/Temperature',
  door: 'Door/DoorStatus', servoState: 'GarageServo/ServoStatus',
  fan: 'Fan/FanStatus', light: 'Lights/LightStatus', pump: 'WaterPump/RelayStatus',
  pir: 'MotionSensor/MotionDetected', water: 'WaterLevelSensor/Value',
  rfidid: 'RFID/CardUID', rfidstatus: 'RFID/AccessStatus',
};

export const isHazard = (status) => ['DANGER', 'CRITICAL'].includes(String(status).toUpperCase());

export const isDoorOpen = ({ door, servoState }) =>
  ['OPEN', 'ON'].includes(String(door).toUpperCase()) || String(servoState).toUpperCase() === 'UNLOCKED';

export const HISTORY_LENGTH = 30;

export function addSample(history, value) {
  const n = Number(value);
  return Number.isFinite(n) ? [...history, n].slice(-HISTORY_LENGTH) : history;
}

const DAY = 24 * 60 * 60 * 1000;

/** 'overdue' | 'soon' | 'ok', from whichever of distance or date is closer. */
export function serviceState(task, odometer, today = new Date()) {
  const km = task.dueKm ? task.dueKm - odometer : Infinity;
  const days = task.dueDate
    ? Math.round((Date.parse(task.dueDate) - Date.parse(today.toISOString().slice(0, 10))) / DAY)
    : Infinity;
  if (km <= 0 || days < 0) return 'overdue';
  if (km <= 1500 || days <= 30) return 'soon';
  return 'ok';
}

export function loadSaved(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep working for this visit */
  }
}
