// Stats.jsx - Pure CSS (No Tailwind)

// ========== CONFIGURABLE THRESHOLDS ==========
const STATS_CONFIG = {
  CURRENT_WARNING: 12,
  CURRENT_CRITICAL: 13,
  TEMP_WARNING: 45,
  TEMP_CRITICAL: 55,
  FLOW_WARNING: 8,
  TANK_MIN: 1,
  TANK_MAX: 5,
};

export default function Stats({ data }) {
  if (!data.length) return null;

  const latest = data[data.length - 1];

  // Helper function to get status class based on value
  const getStatusClass = (value, type) => {
    if (type === 'current') {
      if (value > STATS_CONFIG.CURRENT_CRITICAL) return 'stat-critical';
      if (value > STATS_CONFIG.CURRENT_WARNING) return 'stat-warning';
      return 'stat-normal';
    }
    if (type === 'temp') {
      if (value > STATS_CONFIG.TEMP_CRITICAL) return 'stat-critical';
      if (value > STATS_CONFIG.TEMP_WARNING) return 'stat-warning';
      return 'stat-normal';
    }
    if (type === 'flow') {
      if (value < STATS_CONFIG.FLOW_WARNING) return 'stat-warning';
      return 'stat-normal';
    }
    if (type === 'tank') {
      if (value < STATS_CONFIG.TANK_MIN || value > STATS_CONFIG.TANK_MAX) return 'stat-warning';
      return 'stat-normal';
    }
    if (type === 'vibration') {
      return value === 1 ? 'stat-critical' : 'stat-normal';
    }
    return 'stat-normal';
  };

  // Helper function to get icon based on type
  const getIcon = (type, value) => {
    if (type === 'temp') {
      if (value > 50) return '🔥';
      if (value > 40) return '🌡️';
      return '❄️';
    }
    if (type === 'current') {
      if (value > 13) return '⚡⚡';
      if (value > 10) return '⚡';
      return '💡';
    }
    if (type === 'vibration') {
      return value === 1 ? '📳⚠️' : '✅';
    }
    return null;
  };

  // Helper function to get unit
  const getUnit = (type) => {
    if (type === 'temp') return '°C';
    if (type === 'current') return 'A';
    if (type === 'flow') return 'L/min';
    if (type === 'tank') return 'm';
    if (type === 'humidity') return '%';
    return '';
  };

  return (
    <div className="stats-wrapper">
      <div className="stats-grid">
        {/* Temperature Card */}
        <div className={`stat-card ${getStatusClass(latest.Temperature, 'temp')}`}>
          <div className="stat-card-inner">
            <div className="stat-header">
              <span className="stat-icon">
                {getIcon('temp', latest.Temperature) || '🌡️'}
              </span>
              <span className="stat-label">Temperature</span>
            </div>
            <div className="stat-value-wrapper">
              <span className="stat-value">{latest.Temperature}</span>
              <span className="stat-unit">{getUnit('temp')}</span>
            </div>
            <div className="stat-footer">
              <span className="stat-range">Normal: 20-45{getUnit('temp')}</span>
            </div>
          </div>
        </div>

        {/* Humidity Card */}
        <div className="stat-card">
          <div className="stat-card-inner">
            <div className="stat-header">
              <span className="stat-icon">💧</span>
              <span className="stat-label">Humidity</span>
            </div>
            <div className="stat-value-wrapper">
              <span className="stat-value">{latest.Humidity}</span>
              <span className="stat-unit">{getUnit('humidity')}</span>
            </div>
            <div className="stat-footer">
              <div className="stat-progress">
                <div className="stat-progress-bar" style={{ width: `${Math.min(100, latest.Humidity)}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Flow Rate Card */}
        <div className="stat-card">
          <div className="stat-card-inner">
            <div className="stat-header">
              <span className="stat-icon">🚰</span>
              <span className="stat-label">Flow Rate</span>
            </div>
            <div className="stat-value-wrapper">
              <span className="stat-value">{latest.Flow1}</span>
              <span className="stat-separator">/</span>
              <span className="stat-value">{latest.Flow2}</span>
              <span className="stat-unit">{getUnit('flow')}</span>
            </div>
            <div className="stat-footer">
              <span className="stat-sub">Inlet / Outlet</span>
              <span className="stat-diff">
                Diff: {Math.abs(latest.Flow1 - latest.Flow2).toFixed(1)} {getUnit('flow')}
              </span>
            </div>
          </div>
        </div>

        {/* Current Card */}
        <div className={`stat-card ${getStatusClass(latest.Current, 'current')}`}>
          <div className="stat-card-inner">
            <div className="stat-header">
              <span className="stat-icon">
                {getIcon('current', latest.Current) || '⚡'}
              </span>
              <span className="stat-label">Current</span>
            </div>
            <div className="stat-value-wrapper">
              <span className="stat-value">{latest.Current}</span>
              <span className="stat-unit">{getUnit('current')}</span>
            </div>
            <div className="stat-footer">
              <span className="stat-range">Normal: 0-12{getUnit('current')}</span>
            </div>
          </div>
        </div>

        {/* Tank Height Card */}
        <div className={`stat-card ${getStatusClass(latest.TankHeight, 'tank')}`}>
          <div className="stat-card-inner">
            <div className="stat-header">
              <span className="stat-icon">🛢️</span>
              <span className="stat-label">Tank Level</span>
            </div>
            <div className="stat-value-wrapper">
              <span className="stat-value">{latest.TankHeight}</span>
              <span className="stat-unit">{getUnit('tank')}</span>
            </div>
            <div className="stat-footer">
              <div className="tank-level">
                <div className="tank-level-fill" style={{ height: `${(latest.TankHeight / 5) * 100}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Vibration Card */}
        <div className={`stat-card ${getStatusClass(latest.Vibration, 'vibration')}`}>
          <div className="stat-card-inner">
            <div className="stat-header">
              <span className="stat-icon">
                {getIcon('vibration', latest.Vibration) || '📳'}
              </span>
              <span className="stat-label">Vibration</span>
            </div>
            <div className="stat-value-wrapper">
              <span className="stat-value stat-status">
                {latest.Vibration ? "ALERT" : "NORMAL"}
              </span>
            </div>
            <div className="stat-footer">
              <span className="stat-message">
                {latest.Vibration ? "⚠️ Mechanical issue detected" : "✓ System stable"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}