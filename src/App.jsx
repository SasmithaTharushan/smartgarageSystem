import React, { useState } from 'react';
import { useGarage } from './hooks/useGarage';
import { Trend } from './components/Trend';
import { isHazard } from './lib/garage';
import './style.css';
import { MetricCard } from './components/MetricCard';
import { GarageVisualizer } from './components/GarageVisualizer';
import { SimulationBar } from './components/SimulationBar';
import { DemoTour } from './components/DemoTour';
import { SignIn } from './components/SignIn';
import { VehicleManager } from './components/VehicleManager';
import { AuditLog } from './components/AuditLog';
import {
  Flame,
  Wind,
  Thermometer,
  Droplets,
  Radio,
  Eye,
  Fan,
  Lightbulb,
  Zap,
  Activity,
  AlertTriangle,
  Car,
  Shield,
  SlidersHorizontal
} from 'lucide-react';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { mode, switchMode, configured, connected, user, signIn, signOut, readings, history, logs, alert, dismissAlert, toggleDoor, toggleActuator, trigger } = useGarage();
  const { gasLevel, gasStatus, mq7, mq7status, humidity, temperature, door, servoState, fan, light, pump, pir, rfidid, rfidstatus, water } = readings;
  const status = mode === 'simulation' ? 'Demo Sandbox Active'
    : !configured ? 'Live mode not configured'
    : !user ? 'Sign in required'
    : connected ? 'Database connected' : 'Connecting…';

  return (
    <div className="app-container">
      {/* App Header */}
      <header className="app-header">
        <div className="brand-section">
          <div className="brand-icon">
            <Car size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h1 className="brand-title">GarageOS</h1>
              <span className="badge-version">v2.0</span>
            </div>
            <p className="brand-subtitle">Smart Garage Automation & Vehicle Telemetry Hub</p>
          </div>
        </div>

        <div className="header-controls">
          {/* Mode Switcher */}
          <div className="mode-toggle">
            <button
              onClick={() => switchMode('simulation')}
              aria-pressed={mode === 'simulation'}
              className={`mode-btn ${mode === 'simulation' ? 'active' : ''}`}
            >
              <SlidersHorizontal size={14} /> Interactive Sandbox
            </button>
            <button
              onClick={() => switchMode('live')}
              aria-pressed={mode === 'live'}
              className={`mode-btn ${mode === 'live' ? 'active' : ''}`}
            >
              <Radio size={14} /> Live Firebase
            </button>
          </div>

          <div className="status-pill" role="status">
            <span className="status-dot" />
            <span>{status}</span>
          </div>

          {user && (
            <button className="sim-action-btn" onClick={signOut}>Sign out</button>
          )}
        </div>
      </header>

      {/* Critical Alert Banner */}
      {alert && (
        <div className="alert-banner" role="alert">
          <div className="alert-content">
            <AlertTriangle size={20} />
            <div>
              <strong>{alert.title}: </strong>
              <span>{alert.desc}</span>
            </div>
          </div>
          <button
            onClick={dismissAlert}
            className="sim-action-btn"
            style={{ borderColor: 'rgba(239, 68, 68, 0.5)' }}
          >
            Dismiss
          </button>
        </div>
      )}

      {mode === 'simulation' && <DemoTour />}

      {mode === 'live' && configured && !user && <SignIn onSignIn={signIn} />}

      {/* Navigation Tabs */}
      <nav className="tabs-nav">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
        >
          <Activity size={16} /> Garage Bay & Telemetry
        </button>
        <button
          onClick={() => setActiveTab('vehicles')}
          className={`tab-btn ${activeTab === 'vehicles' ? 'active' : ''}`}
        >
          <Car size={16} /> Vehicle Maintenance Ledger
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
        >
          <Shield size={16} /> Access & Security Logs
        </button>
      </nav>

      {/* TAB 1: GARAGE DASHBOARD */}
      {activeTab === 'dashboard' && (
        <>
          {/* Sandbox Control Strip */}
          {mode === 'simulation' && <SimulationBar onTriggerEvent={trigger} />}

          {/* Main Dashboard Grid */}
          <div className="dashboard-grid">
            {/* Visual Garage Controller */}
            <GarageVisualizer
              telemetry={{
                doorStatus: door,
                servoState,
                smokeStatus: gasStatus,
                coStatus: mq7status,
                hazard: isHazard(gasStatus) || isHazard(mq7status),
                motionDetected: pir === 'Motion Detected' || pir === true || pir === 1,
                fanStatus: fan,
                lightStatus: light
              }}
              onToggleDoor={toggleDoor}
            />

            {/* Environmental & Safety Telemetry Cards */}
            <div className="telemetry-grid">
              <MetricCard
                label="Smoke Level (MQ-2)"
                value={gasLevel}
                unit="ppm"
                status={gasStatus}
                statusType={isHazard(gasStatus) ? 'danger' : 'normal'}
                icon={Flame}
                extraInfo="Fire Safety"
              />

              <MetricCard
                label="CO Gas Level (MQ-7)"
                value={mq7}
                unit="ppm"
                status={mq7status}
                statusType={isHazard(mq7status) ? 'danger' : 'normal'}
                icon={Wind}
                extraInfo="Toxic Gas Monitor"
              />

              <MetricCard
                label="Ambient Temperature"
                value={temperature}
                status="DHT11 Sensor"
                statusType="normal"
                icon={Thermometer}
                extraInfo="Climate Zone"
              />

              <MetricCard
                label="Garage Humidity"
                value={humidity}
                status="Optimal"
                statusType="normal"
                icon={Droplets}
                extraInfo="Moisture Check"
              />

              <MetricCard
                label="Sump Water Level"
                value={water}
                status={pump === 'ON' ? 'Drain Pump Active' : 'Normal Basin'}
                statusType={pump === 'ON' ? 'warning' : 'normal'}
                icon={Droplets}
                extraInfo="Flood Prevention"
              />

              <MetricCard
                label="Perimeter Motion (PIR)"
                value={pir}
                status={pir === 'Motion Detected' ? 'Vehicle / Person' : 'Clear Zone'}
                statusType={pir === 'Motion Detected' ? 'warning' : 'normal'}
                icon={Eye}
                extraInfo="Motion Tracker"
              />

              <MetricCard
                label="RFID Gate Status"
                value={rfidstatus}
                status={`UID: ${rfidid}`}
                statusType={String(rfidstatus).toUpperCase() === 'DENIED' ? 'danger' : 'normal'}
                icon={Radio}
                extraInfo="Keyless Access"
              />

              <MetricCard
                label="Servo Lock Status"
                value={servoState}
                status={servoState === 'LOCKED' ? 'Securely Latched' : 'Door Unlocked'}
                statusType="normal"
                icon={Shield}
                extraInfo="Hardware Interlock"
              />
            </div>
          </div>

          <div className="trends">
            <Trend label="Smoke" values={history.gasLevel} />
            <Trend label="Carbon monoxide" values={history.mq7} />
          </div>

          {/* Quick Actuator Switches Strip */}
          <div className="actuators-section">
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>
                Hardware Actuators & Relays
              </h4>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Directly toggle garage ventilation, safety lighting, and sump drainage
              </p>
            </div>

            <div className="actuator-switches">
              <div className="actuator-item">
                <button
                  onClick={() => toggleActuator('fan')}
                  aria-pressed={fan === 'ON'}
                  className={`toggle-switch-btn ${fan === 'ON' ? 'active' : ''}`}
                >
                  <Fan size={14} className={fan === 'ON' ? 'animate-spin' : ''} />
                  Exhaust Fan: {fan}
                </button>
              </div>

              <div className="actuator-item">
                <button
                  onClick={() => toggleActuator('light')}
                  aria-pressed={light === 'ON'}
                  className={`toggle-switch-btn ${light === 'ON' ? 'active' : ''}`}
                >
                  <Lightbulb size={14} />
                  Security Light: {light}
                </button>
              </div>

              <div className="actuator-item">
                <button
                  onClick={() => toggleActuator('pump')}
                  aria-pressed={pump === 'ON'}
                  className={`toggle-switch-btn ${pump === 'ON' ? 'active' : ''}`}
                >
                  <Zap size={14} />
                  Water Sump Pump: {pump}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: VEHICLE MAINTENANCE TRACKER */}
      {activeTab === 'vehicles' && <VehicleManager />}

      {/* TAB 3: AUDIT & SECURITY LOGS */}
      {activeTab === 'security' && <AuditLog logs={logs} />}

      {/* Footer */}
      <footer className="app-footer">
        <p>
          <strong>GarageOS</strong> • Open-Source Smart Garage & Vehicle Telemetry System by{' '}
          <a
            href="https://github.com/SasmithaTharushan"
            target="_blank"
            rel="noreferrer"
            className="footer-link"
          >
            Sasmitha Tharushan
          </a>
        </p>
      </footer>
    </div>
  );
};

export default App;
