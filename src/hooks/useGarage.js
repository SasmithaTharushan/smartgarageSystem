import { useEffect, useRef, useState } from 'react';
import { db, ref, onValue, set, watchUser, signIn, signOutUser } from '../firebase';
import { SAFE_READINGS, PATHS, addSample, isDoorOpen } from '../lib/garage';

const INITIAL_LOGS = [
  { id: 1, time: 'Just now', event: 'System Check', uid: 'SYSTEM_DAEMON', source: 'Internal Monitor', status: 'SUCCESS' },
  { id: 2, time: '12 mins ago', event: 'RFID Access Granted', uid: 'E4:90:A1:2C', source: 'RC522 Gate Sensor', status: 'ALLOWED' },
  { id: 3, time: '1 hour ago', event: 'Exhaust Cycle Complete', uid: 'RELAY_FAN_01', source: 'Automation Rule', status: 'NORMAL' },
  { id: 4, time: '3 hours ago', event: 'Motion Detected', uid: 'PIR_SENSOR_01', source: 'Perimeter Sensor', status: 'SUCCESS' },
];

const SCENARIOS = {
  CAR_ARRIVE: {
    changes: { pir: 'Motion Detected', light: 'ON', door: 'OPEN', servoState: 'UNLOCKED' },
    log: ['Vehicle Arrival Detected by PIR Sensor', 'PIR_AUTO', 'Perimeter Sensor', 'ALLOWED'],
  },
  SMOKE_LEAK: {
    changes: { gasLevel: 685, gasStatus: 'DANGER', fan: 'ON' },
    alert: { title: 'CRITICAL SMOKE LEAK DETECTED (MQ-2)', desc: 'Exhaust fan activated automatically for safety. Garage bay ventilated.' },
    log: ['Smoke Level Critical: 685 ppm', 'MQ2_SENSOR', 'Emergency System', 'ALERT'],
  },
  CO_SPIKE: {
    changes: { mq7: 182, mq7status: 'CRITICAL', fan: 'ON' },
    alert: { title: 'CARBON MONOXIDE (CO) ALERT (MQ-7)', desc: 'Dangerous CO concentration. Ventilation forced ON.' },
    log: ['CO Spike Detected: 182 ppm', 'MQ7_SENSOR', 'Emergency System', 'ALERT'],
  },
  WATER_RISE: {
    changes: { water: '88 cm (High)', pump: 'ON' },
    alert: { title: 'WATER SUMP LEVEL WARNING', desc: 'Water level reached threshold. Automatic sump pump drainage started.' },
    log: ['Water Level Exceeded Safe Threshold', 'WATER_PROBE', 'Sump Controller', 'ALERT'],
  },
  RESET: { changes: SAFE_READINGS, log: ['Telemetry Reset to Safe Values', 'ADMIN_SIM', 'Demo Sandbox', 'NORMAL'] },
};

const ACTUATORS = { fan: 'Exhaust Fan', light: 'Perimeter Light', pump: 'Sump Pump' };

export function useGarage() {
  const [mode, setMode] = useState('simulation');
  const [readings, setReadings] = useState(SAFE_READINGS);
  const [history, setHistory] = useState({ gasLevel: [SAFE_READINGS.gasLevel], mq7: [SAFE_READINGS.mq7] });
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [alert, setAlert] = useState(null);
  const [connected, setConnected] = useState(false);
  const nextId = useRef(INITIAL_LOGS.length);
  const [user, setUser] = useState(null);
  const live = mode === 'live';

  useEffect(() => watchUser(setUser), []);

  const apply = (changes) => {
    setReadings((r) => ({ ...r, ...changes }));
    setHistory((h) => ({
      gasLevel: 'gasLevel' in changes ? addSample(h.gasLevel, changes.gasLevel) : h.gasLevel,
      mq7: 'mq7' in changes ? addSample(h.mq7, changes.mq7) : h.mq7,
    }));
  };

  const addLog = (event, uid, source, status) => {
    const entry = { id: ++nextId.current, time: new Date().toLocaleTimeString(), event, uid, source, status };
    setLogs((prev) => [entry, ...prev.slice(0, 19)]);
  };

  const switchMode = (next) => {
    setMode(next);
    setAlert(null);
    setConnected(false);
    // Never show demo numbers as if they came from hardware, or the reverse.
    const blank = Object.fromEntries(Object.keys(SAFE_READINGS).map((k) => [k, '--']));
    setReadings(next === 'live' ? { ...blank, door: 'CLOSED', servoState: 'LOCKED' } : SAFE_READINGS);
    setHistory(next === 'live' ? { gasLevel: [], mq7: [] } : { gasLevel: [SAFE_READINGS.gasLevel], mq7: [SAFE_READINGS.mq7] });
  };

  useEffect(() => {
    if (!live || !db || !user) return undefined;
    const stop = [onValue(ref(db, '.info/connected'), (s) => setConnected(s.val() === true))];
    for (const [key, path] of Object.entries(PATHS)) {
      stop.push(onValue(
        ref(db, path),
        (s) => { if (s.val() !== null) apply({ [key]: s.val() }); },
        () => setAlert({ title: 'Cannot read live data', desc: 'The database refused access. Check its security rules.' }),
      ));
    }
    return () => {
      stop.forEach((unsubscribe) => unsubscribe());
      setConnected(false);
    };
  }, [live, user]);

  const signOut = async () => {
    await signOutUser();
    switchMode('simulation');
  };

  const send = (changes) => {
    if (!live) {
      apply(changes);
      return true;
    }
    if (!db) {
      setAlert({ title: 'Not connected', desc: 'Live mode is not configured, so nothing was sent.' });
      return false;
    }
    if (!user) {
      setAlert({ title: 'Sign in first', desc: 'Nothing was sent.' });
      return false;
    }
    for (const [key, value] of Object.entries(changes)) {
      set(ref(db, PATHS[key]), value).catch(() =>
        setAlert({ title: 'Command failed', desc: 'The database did not accept that change.' }));
    }
    return true;
  };

  const toggleDoor = () => {
    const open = isDoorOpen(readings);
    if (live && !window.confirm(open ? 'Close and lock the real garage door?' : 'Open and unlock the real garage door?')) return;
    if (!send({ door: open ? 'CLOSED' : 'OPEN', servoState: open ? 'LOCKED' : 'UNLOCKED' })) return;
    addLog(open ? 'Garage Door Closed & Locked' : 'Garage Door Opened', 'REMOTE_APP', 'Dashboard Web App', 'SUCCESS');
  };

  const toggleActuator = (key) => {
    const next = readings[key] === 'ON' ? 'OFF' : 'ON';
    if (!send({ [key]: next })) return;
    addLog(`${ACTUATORS[key]} turned ${next}`, 'MANUAL_OVERRIDE', 'Web Dashboard', 'NORMAL');
  };

  const trigger = (type) => {
    const scenario = SCENARIOS[type];
    if (!scenario || live) return;
    apply(scenario.changes);
    if (scenario.alert || type === 'RESET') setAlert(scenario.alert ?? null);
    addLog(...scenario.log);
  };

  return {
    mode, switchMode, configured: Boolean(db), connected, user, signIn, signOut, readings, history, logs,
    alert, dismissAlert: () => setAlert(null), toggleDoor, toggleActuator, trigger,
  };
}
