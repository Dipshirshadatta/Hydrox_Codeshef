// Analysis.jsx - Pure CSS (No Tailwind)
import { useState } from "react";

// ========== CONFIGURABLE THRESHOLDS - CHANGE THESE FOR YOUR PUMP ==========

// Temperature Thresholds
const TEMP_NORMAL_MAX = 42;        // °C - Normal operating temperature max
const TEMP_WARNING = 48;           // °C - Warning threshold
const TEMP_CRITICAL = 55;          // °C - Critical threshold  
const TEMP_EMERGENCY = 60;         // °C - Emergency shutdown threshold
const TEMP_RATE_WARNING = 1.5;     // °C/hour - Temperature rise rate warning
const TEMP_RATE_CRITICAL = 2.0;    // °C/hour - Temperature rise rate critical

// Current Thresholds
const CURRENT_NORMAL_MAX = 10;     // Amps - Normal current max
const CURRENT_WARNING = 12;        // Amps - Warning threshold
const CURRENT_CRITICAL = 13;       // Amps - Critical threshold
const CURRENT_SPIKE = 12;          // Amps - What counts as a current spike
const CURRENT_JUMP = 3;            // Amps - Sudden jump detection
const CURRENT_RATE_WARNING = 0.8;  // Amps/hour - Current rise rate warning
const CURRENT_RATE_CRITICAL = 1.2; // Amps/hour - Current rise rate critical

// Flow & Leakage Thresholds
const FLOW_DIFF_MINOR = 2.5;       // L/min - Minor flow discrepancy
const FLOW_DIFF_WARNING = 4.0;     // L/min - Leakage suspected
const FLOW_DIFF_CRITICAL = 6.0;    // L/min - Major leakage detected
const FLOW_LOW = 6;                // L/min - Low flow threshold
const FLOW_NORMAL_MIN = 8;         // L/min - Minimum normal flow
const FLOW_NORMAL_MAX = 20;        // L/min - Maximum normal flow

// Efficiency Thresholds
const EFFICIENCY_WARNING = 0.85;   // 85% of average efficiency = warning
const EFFICIENCY_CRITICAL = 0.60;  // 60% of average efficiency = critical
const HIGH_CURRENT_LOW_FLOW_CURRENT = 12;  // Amps - High current threshold
const HIGH_CURRENT_LOW_FLOW_FLOW = 6;      // L/min - Low flow threshold

// Trend Detection Thresholds
const TREND_SLOW_RISE = 0.03;      // Slope value - Gradual increase
const TREND_RAPID_RISE = 0.08;     // Slope value - Rapid increase
const TREND_FALLING = -0.03;       // Slope value - Decreasing

// Vibration Thresholds
const VIBRATION_MINOR_PERCENT = 5;        // % of readings - Minor vibration
const VIBRATION_OCCASIONAL_PERCENT = 15;  // % of readings - Occasional vibration
const VIBRATION_FREQUENT_SEQUENCE = 5;    // Consecutive readings - Frequent
const VIBRATION_CONTINUOUS_SEQUENCE = 10; // Consecutive readings - Continuous
const VIBRATION_SEQUENCE_LENGTH = 3;      // Minimum sequence to count

// Spike Detection Thresholds
const SPIKE_HIGH_PERCENT = 0.25;    // 25% of readings = critical spikes
const SPIKE_MEDIUM_PERCENT = 0.12;   // 12% of readings = high spikes
const JUMP_HIGH_PERCENT = 0.15;     // 15% of readings = critical jumps
const JUMP_MEDIUM_PERCENT = 0.08;    // 8% of readings = high jumps
const SPIKE_MINOR_COUNT = 3;         // More than 3 spikes = minor issue

// Data Window
const DEFAULT_DATA_WINDOW = 200;     // Number of data points to analyze

// Health Score Thresholds
const HEALTH_CRITICAL = 40;          // Score below this = critical
const HEALTH_URGENT = 60;            // Score below this = urgent
const HEALTH_WARNING = 75;           // Score below this = warning

// ========== END OF CONFIGURABLE VARIABLES ==========

export default function Analysis({ data, dataWindow = DEFAULT_DATA_WINDOW }) {
  const [showDetails, setShowDetails] = useState(false);
  const [expandedSection, setExpandedSection] = useState(null);
  
  if (!data.length) return null;

  // Use last N data points
  const analysisData = data.slice(-Math.min(dataWindow, data.length));
  const actualWindowSize = analysisData.length;
  
  // ========== BASIC STATISTICS ==========
  const tempAvg = (analysisData.reduce((a, b) => a + b.Temperature, 0) / analysisData.length).toFixed(2);
  const tempMax = Math.max(...analysisData.map(d => d.Temperature));
  const tempCurrent = analysisData[analysisData.length - 1].Temperature;
  
  const currentAvg = (analysisData.reduce((a, b) => a + b.Current, 0) / analysisData.length).toFixed(2);
  const currentMax = Math.max(...analysisData.map(d => d.Current));
  const currentCurrent = analysisData[analysisData.length - 1].Current;
  
  const flowDiffAvg = (analysisData.reduce((a, b) => a + Math.abs(b.Flow1 - b.Flow2), 0) / analysisData.length).toFixed(2);
  
  // ========== TREND DETECTION ==========
  const temperatureTrend = detectTrend(analysisData.map(d => d.Temperature), 'temperature');
  const currentTrend = detectTrend(analysisData.map(d => d.Current), 'current');
  const efficiencyTrend = detectEfficiencyTrend(analysisData);
  const correlationTrend = detectCorrelationTrend(analysisData);
  
  // ========== RISK ANALYSES ==========
  const thermalRisk = analyzeThermalRisk(tempCurrent, tempMax, currentCurrent, temperatureTrend, currentTrend, correlationTrend);
  const spikeAnalysis = detectCurrentSpikes(analysisData);
  const leakageAnalysis = detectLeakage(analysisData);
  const efficiencyAnalysis = analyzePumpEfficiency(analysisData, efficiencyTrend);
  const vibrationAnalysis = analyzeVibrationImpact(analysisData);
  
  // ========== MAINTENANCE SCORE ==========
  const maintenanceScore = calculateMaintenanceScore(thermalRisk, spikeAnalysis, leakageAnalysis, efficiencyAnalysis, vibrationAnalysis, temperatureTrend, currentTrend);
  
  // ========== TREND ANALYSIS ==========
  const trendAnalysis = analyzeTrends(analysisData, temperatureTrend, currentTrend, correlationTrend);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="analysis-container">
      {/* Header */}
      <div className="analysis-header">
        <div>
          <h3 className="analysis-title">🔬 Advanced Pump Diagnostics</h3>
          <p className="analysis-subtitle">
            Analyzing {actualWindowSize} data points | 
            Thresholds: Temp&gt;{TEMP_WARNING}°C | Current&gt;{CURRENT_WARNING}A | Leakage&gt;{FLOW_DIFF_WARNING}L/min
          </p>
        </div>
        <button onClick={() => setShowDetails(!showDetails)} className="btn btn-outline btn-sm">
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
      </div>

      {/* Trend Alert Banner */}
      {(temperatureTrend.status === 'rising_significant' || currentTrend.status === 'rising_significant' || correlationTrend.status === 'both_rising') && (
        <div className="trend-banner">
          <h4 className="trend-title">📈 DEGRADATION TREND DETECTED</h4>
          <div className="trend-grid">
            {temperatureTrend.status === 'rising_significant' && (
              <div className="trend-item">
                <span className="trend-icon">🌡️</span>
                <div>
                  <div className="trend-label">Temperature</div>
                  <div className="trend-value">Rising {temperatureTrend.ratePerHour.toFixed(1)}°C/hour</div>
                  <div className="trend-threshold">Warning: {TEMP_RATE_WARNING}°C/h | Critical: {TEMP_RATE_CRITICAL}°C/h</div>
                </div>
              </div>
            )}
            {currentTrend.status === 'rising_significant' && (
              <div className="trend-item">
                <span className="trend-icon">⚡</span>
                <div>
                  <div className="trend-label">Current</div>
                  <div className="trend-value">Rising {currentTrend.ratePerHour.toFixed(1)}A/hour</div>
                  <div className="trend-threshold">Warning: {CURRENT_RATE_WARNING}A/h | Critical: {CURRENT_RATE_CRITICAL}A/h</div>
                </div>
              </div>
            )}
            {correlationTrend.status === 'both_rising' && (
              <div className="trend-item trend-critical">
                <span className="trend-icon">⚠️</span>
                <div>
                  <div className="trend-label">Critical Alert</div>
                  <div className="trend-value">Temperature & Current both rising!</div>
                  <div className="trend-threshold">Serious degradation - schedule inspection</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Risk Overview Cards */}
      <div className="risk-grid">
        <RiskCard 
          title="Thermal Risk" 
          level={thermalRisk.level}
          score={thermalRisk.score}
          message={thermalRisk.message}
          details={thermalRisk.details}
          showDetails={showDetails}
          icon="🔥"
        />
        <RiskCard 
          title="Electrical Stability" 
          level={spikeAnalysis.level}
          score={spikeAnalysis.score}
          message={spikeAnalysis.message}
          details={spikeAnalysis.details}
          showDetails={showDetails}
          icon="⚡"
        />
        <RiskCard 
          title="Leakage Risk" 
          level={leakageAnalysis.level}
          score={leakageAnalysis.score}
          message={leakageAnalysis.message}
          details={leakageAnalysis.details}
          showDetails={showDetails}
          icon="💧"
        />
      </div>

      {/* Pump Efficiency & Maintenance */}
      <div className="two-columns">
        <div className="info-card">
          <div className="info-card-header" onClick={() => toggleSection('efficiency')}>
            <span className="info-card-icon">⚙️</span>
            <h4 className="info-card-title">Pump Efficiency</h4>
            <span className="info-card-toggle">{expandedSection === 'efficiency' ? '▼' : '▶'}</span>
          </div>
          {expandedSection === 'efficiency' && (
            <div className="info-card-content">
              <div className="info-row">
                <span className="info-label">Flow Difference:</span>
                <span className={`info-value ${flowDiffAvg > FLOW_DIFF_WARNING ? 'text-warning' : 'text-success'}`}>
                  {flowDiffAvg} L/min
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Efficiency Ratio:</span>
                <span className={`info-value ${efficiencyAnalysis.efficiency < 0.7 ? 'text-warning' : 'text-success'}`}>
                  {efficiencyAnalysis.efficiency.toFixed(2)} A/(L/min)
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Efficiency Trend:</span>
                <span className={`info-value ${
                  efficiencyTrend.status === 'degrading' ? 'text-critical' : 
                  efficiencyTrend.status === 'slightly_degrading' ? 'text-warning' : 'text-success'
                }`}>
                  {efficiencyTrend.message}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Status:</span>
                <span className={`info-value ${
                  efficiencyAnalysis.status === 'Good' ? 'text-success' : 
                  efficiencyAnalysis.status === 'Warning' ? 'text-warning' : 'text-critical'
                }`}>
                  {efficiencyAnalysis.message}
                </span>
              </div>
              {efficiencyAnalysis.suggestion && (
                <div className="info-suggestion">
                  💡 {efficiencyAnalysis.suggestion}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="info-card">
          <div className="info-card-header" onClick={() => toggleSection('maintenance')}>
            <span className="info-card-icon">🔧</span>
            <h4 className="info-card-title">Predictive Maintenance</h4>
            <span className="info-card-toggle">{expandedSection === 'maintenance' ? '▼' : '▶'}</span>
          </div>
          {expandedSection === 'maintenance' && (
            <div className="info-card-content">
              <div className="info-row">
                <span className="info-label">Health Score:</span>
                <div className="health-bar-container">
                  <div className={`health-bar ${getHealthClass(maintenanceScore)}`} style={{ width: `${maintenanceScore}%` }}></div>
                </div>
                <span className={`health-score ${getHealthClass(maintenanceScore)}`}>{maintenanceScore}%</span>
              </div>
              <div className="info-row">
                <span className="info-label">Vibration Pattern:</span>
                <span className={`info-value ${
                  vibrationAnalysis.pattern === 'continuous' ? 'text-critical' :
                  vibrationAnalysis.pattern === 'frequent' ? 'text-warning' : 'text-success'
                }`}>
                  {vibrationAnalysis.patternMessage}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Degradation Rate:</span>
                <span className={`info-value ${
                  temperatureTrend.ratePerHour > TEMP_RATE_CRITICAL || currentTrend.ratePerHour > CURRENT_RATE_CRITICAL ? 'text-critical' : 
                  temperatureTrend.ratePerHour > TEMP_RATE_WARNING || currentTrend.ratePerHour > CURRENT_RATE_WARNING ? 'text-warning' : 'text-success'
                }`}>
                  {getDegradationRate(temperatureTrend, currentTrend)}
                </span>
              </div>
              <div className="info-recommendation">
                🎯 {getMaintenanceRecommendation(maintenanceScore, vibrationAnalysis, thermalRisk, temperatureTrend, currentTrend)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rate of Change Analysis */}
      <div className="rate-card">
        <div className="rate-card-header" onClick={() => toggleSection('rate')}>
          <h4 className="rate-card-title">📈 Rate of Change Analysis</h4>
          <span className="rate-card-toggle">{expandedSection === 'rate' ? '▼' : '▶'}</span>
        </div>
        {expandedSection === 'rate' && (
          <div className="rate-card-content">
            <div className="rate-grid">
              <div className="rate-item">
                <div className="rate-label">🌡️ Temperature Rate:</div>
                <div className={`rate-value ${
                  temperatureTrend.ratePerHour > TEMP_RATE_WARNING ? 'text-critical' : 
                  temperatureTrend.ratePerHour > TEMP_RATE_WARNING/2 ? 'text-warning' : 'text-success'
                }`}>
                  {temperatureTrend.ratePerHour > 0 ? '+' : ''}{temperatureTrend.ratePerHour.toFixed(2)} °C/hour
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min(100, (temperatureTrend.ratePerHour / TEMP_RATE_CRITICAL) * 100)}%` }}></div>
                </div>
                <div className="rate-description">{temperatureTrend.description}</div>
              </div>
              
              <div className="rate-item">
                <div className="rate-label">⚡ Current Rate:</div>
                <div className={`rate-value ${
                  currentTrend.ratePerHour > CURRENT_RATE_WARNING ? 'text-critical' : 
                  currentTrend.ratePerHour > CURRENT_RATE_WARNING/2 ? 'text-warning' : 'text-success'
                }`}>
                  {currentTrend.ratePerHour > 0 ? '+' : ''}{currentTrend.ratePerHour.toFixed(2)} A/hour
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min(100, (currentTrend.ratePerHour / CURRENT_RATE_CRITICAL) * 100)}%` }}></div>
                </div>
                <div className="rate-description">{currentTrend.description}</div>
              </div>
              
              <div className="rate-item">
                <div className="rate-label">📊 Efficiency Trend:</div>
                <div className={`rate-value ${
                  efficiencyTrend.status === 'degrading' ? 'text-critical' : 
                  efficiencyTrend.status === 'slightly_degrading' ? 'text-warning' : 'text-success'
                }`}>
                  {efficiencyTrend.message}
                </div>
                <div className="rate-description">{efficiencyTrend.description}</div>
              </div>
              
              <div className="rate-item">
                <div className="rate-label">🎯 Prediction:</div>
                <div className="rate-value text-warning">{trendAnalysis.prediction}</div>
                <div className="rate-description">{trendAnalysis.recommendation}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Critical Findings */}
      {(thermalRisk.detailedFindings || spikeAnalysis.detailedFindings || leakageAnalysis.detailedFindings || vibrationAnalysis.detailedFindings) && (
        <div className="critical-findings">
          <h4 className="critical-title">⚠️ Critical Findings</h4>
          <ul className="critical-list">
            {temperatureTrend.status === 'rising_significant' && (
              <li className="critical-item">📈 Temperature rising at {temperatureTrend.ratePerHour.toFixed(1)}°C/hour (Warning: {TEMP_RATE_WARNING}°C/h)</li>
            )}
            {currentTrend.status === 'rising_significant' && (
              <li className="critical-item">📈 Current rising at {currentTrend.ratePerHour.toFixed(1)}A/hour (Warning: {CURRENT_RATE_WARNING}A/h)</li>
            )}
            {correlationTrend.status === 'both_rising' && (
              <li className="critical-item critical-high">⚠️ CRITICAL: Temperature and current both rising - Serious pump degradation detected</li>
            )}
            {thermalRisk.detailedFindings && <li className="critical-item">🔥 {thermalRisk.detailedFindings}</li>}
            {spikeAnalysis.detailedFindings && <li className="critical-item">⚡ {spikeAnalysis.detailedFindings}</li>}
            {leakageAnalysis.detailedFindings && <li className="critical-item">💧 {leakageAnalysis.detailedFindings}</li>}
            {vibrationAnalysis.detailedFindings && <li className="critical-item">📳 {vibrationAnalysis.detailedFindings}</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

// ========== HELPER COMPONENTS ==========

function RiskCard({ title, level, score, message, details, showDetails, icon }) {
  const getLevelClass = () => {
    switch(level) {
      case 'critical': return 'risk-card risk-critical';
      case 'high': return 'risk-card risk-high';
      case 'medium': return 'risk-card risk-medium';
      default: return 'risk-card risk-low';
    }
  };
  
  const getScoreClass = () => {
    if (score < HEALTH_CRITICAL) return 'risk-score critical';
    if (score < HEALTH_URGENT) return 'risk-score warning';
    return 'risk-score good';
  };
  
  return (
    <div className={getLevelClass()}>
      <div className="risk-header">
        <div className="risk-icon">{icon}</div>
        <div className="risk-title">{title}</div>
        <div className={getScoreClass()}>{score}%</div>
      </div>
      <p className="risk-message">{message}</p>
      {showDetails && details && <p className="risk-details">{details}</p>}
    </div>
  );
}

// ========== HELPER FUNCTIONS ==========

function detectTrend(values, parameterName) {
  if (values.length < 10) {
    return { status: 'insufficient_data', ratePerHour: 0, description: 'Need more data points', message: 'Insufficient data' };
  }
  
  const n = values.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  
  const sumX = indices.reduce((a, b) => a + b, 0);
  const sumY = values.reduce((a, b) => a + b, 0);
  const sumXY = indices.reduce((sum, x, i) => sum + x * values[i], 0);
  const sumXX = indices.reduce((sum, x) => sum + x * x, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const ratePerHour = slope * 60;
  
  let status = 'stable';
  let description = `${parameterName} is stable`;
  let message = 'Stable';
  
  if (slope > TREND_RAPID_RISE) {
    status = 'rising_significant';
    message = 'Rapidly increasing';
    description = `${parameterName} increasing at concerning rate (${ratePerHour.toFixed(1)}/hour)`;
  } else if (slope > TREND_SLOW_RISE) {
    status = 'rising_slight';
    message = 'Slowly increasing';
    description = `${parameterName} showing gradual increase`;
  } else if (slope < TREND_FALLING) {
    status = 'falling';
    message = 'Decreasing';
    description = `${parameterName} is decreasing`;
  }
  
  return { status, ratePerHour, slope, description, message };
}

function detectEfficiencyTrend(data) {
  const efficiencies = data.map(d => {
    const totalFlow = d.Flow1 + d.Flow2;
    return totalFlow / (d.Current || 1);
  });
  
  const trend = detectTrend(efficiencies, 'efficiency');
  
  let status = 'stable';
  let message = 'Stable';
  let description = 'Pump efficiency holding steady';
  
  if (trend.slope < -0.015) {
    status = 'degrading';
    message = 'Rapidly degrading';
    description = 'Efficiency dropping quickly - immediate attention needed';
  } else if (trend.slope < -0.005) {
    status = 'slightly_degrading';
    message = 'Slowly degrading';
    description = 'Gradual efficiency loss - monitor closely';
  } else if (trend.slope > 0.005) {
    status = 'improving';
    message = 'Improving';
    description = 'Efficiency showing improvement';
  }
  
  return { status, message, description, slope: trend.slope, ratePerHour: trend.ratePerHour };
}

function detectCorrelationTrend(data) {
  if (data.length < 20) return { status: 'insufficient', correlation: 0 };
  
  const recentData = data.slice(-20);
  const temps = recentData.map(d => d.Temperature);
  const currents = recentData.map(d => d.Current);
  
  const tempTrend = detectTrend(temps, 'temperature');
  const currentTrend = detectTrend(currents, 'current');
  
  let status = 'normal';
  let message = '';
  
  if (tempTrend.status === 'rising_significant' && currentTrend.status === 'rising_significant') {
    status = 'both_rising';
    message = 'Critical: Both temperature and current rising!';
  } else if (tempTrend.status === 'rising_significant') {
    status = 'temp_only_rising';
    message = 'Temperature rising (current stable) - possible cooling issue';
  } else if (currentTrend.status === 'rising_significant') {
    status = 'current_only_rising';
    message = 'Current rising - possible blockage developing';
  }
  
  return { status, message, tempTrend, currentTrend };
}

function analyzeThermalRisk(tempCurrent, tempMax, currentCurrent, temperatureTrend, currentTrend, correlationTrend) {
  let score = 100;
  let level = "low";
  let message = "Operating normally";
  let details = "";
  let detailedFindings = "";
  
  if (tempCurrent > TEMP_CRITICAL || tempMax > TEMP_EMERGENCY) {
    score -= 50;
    level = "critical";
    message = "CRITICAL: Severe overheating!";
    details = `Current temp: ${tempCurrent}°C (Limit: ${TEMP_CRITICAL}°C)`;
    detailedFindings = `Temperature at ${tempCurrent}°C exceeds safe limit. Risk of motor damage.`;
  } else if (tempCurrent > TEMP_WARNING || tempMax > TEMP_CRITICAL) {
    score -= 30;
    level = "high";
    message = "High temperature detected";
    details = `Temp: ${tempCurrent}°C (Warning: ${TEMP_WARNING}°C)`;
    detailedFindings = `Elevated temperature (${tempCurrent}°C) indicates pump working hard.`;
  } else if (tempCurrent > TEMP_NORMAL_MAX) {
    score -= 10;
    level = "medium";
    message = "Elevated temperature";
    details = `Above normal (${TEMP_NORMAL_MAX}°C)`;
  }
  
  if (temperatureTrend.status === 'rising_significant') {
    score -= 20;
    if (level !== "critical") level = "high";
    message = "⚠️ Temperature rising rapidly!";
    details = `Rising at ${temperatureTrend.ratePerHour.toFixed(1)}°C/hour`;
    detailedFindings = `Temperature increasing at ${temperatureTrend.ratePerHour.toFixed(1)}°C/hour. Possible cooling failure.`;
  } else if (temperatureTrend.status === 'rising_slight') {
    score -= 8;
    if (level === "low") level = "medium";
    message = "Temperature slowly increasing";
  }
  
  if (currentCurrent > CURRENT_CRITICAL && tempCurrent > TEMP_WARNING) {
    score -= 20;
    if (level !== "critical") level = "high";
    message = "⚠️ High current + high temperature = Severe overload!";
  }
  
  if (correlationTrend.status === 'both_rising') {
    score -= 25;
    level = "critical";
    message = "🚨 CRITICAL: Temperature & Current both rising!";
    detailedFindings = "Pump showing clear degradation pattern. Immediate inspection required.";
  }
  
  return { score: Math.max(0, score), level, message, details, detailedFindings };
}

function detectCurrentSpikes(data) {
  let spikeCount = 0;
  let significantSpikes = 0;
  
  for (let i = 1; i < data.length; i++) {
    const current = data[i].Current;
    const prevCurrent = data[i-1].Current;
    
    if (current > CURRENT_SPIKE) {
      spikeCount++;
    }
    
    const jump = Math.abs(current - prevCurrent);
    if (jump > CURRENT_JUMP) {
      significantSpikes++;
    }
  }
  
  let score = 100;
  let level = "low";
  let message = "Stable current draw";
  let details = "";
  let detailedFindings = "";
  
  const spikePercentage = spikeCount / data.length;
  const spikeJumpPercentage = significantSpikes / data.length;
  
  if (spikePercentage > SPIKE_HIGH_PERCENT || spikeJumpPercentage > JUMP_HIGH_PERCENT) {
    score -= 50;
    level = "critical";
    message = "Severe current instability!";
    details = `${spikeCount} high current events, ${significantSpikes} sudden jumps`;
    detailedFindings = `Current source highly unstable. Check power supply immediately.`;
  } else if (spikePercentage > SPIKE_MEDIUM_PERCENT || spikeJumpPercentage > JUMP_MEDIUM_PERCENT) {
    score -= 30;
    level = "high";
    message = "Current fluctuations detected";
    detailedFindings = `Intermittent current spikes suggest power supply issues.`;
  } else if (significantSpikes > SPIKE_MINOR_COUNT) {
    score -= 10;
    level = "medium";
    message = "Minor current variations";
  }
  
  return { score: Math.max(0, score), level, message, details, detailedFindings };
}

function detectLeakage(data) {
  let flowDifferences = [];
  let majorLeakageEvents = 0;
  
  for (let i = 0; i < data.length; i++) {
    const diff = Math.abs(data[i].Flow1 - data[i].Flow2);
    flowDifferences.push(diff);
    if (diff > FLOW_DIFF_WARNING) {
      majorLeakageEvents++;
    }
  }
  
  const avgDiff = flowDifferences.reduce((a,b) => a+b, 0) / flowDifferences.length;
  const latestDiff = Math.abs(data[data.length-1].Flow1 - data[data.length-1].Flow2);
  
  let score = 100;
  let level = "low";
  let message = "Flow sensors consistent";
  let details = `Avg diff: ${avgDiff.toFixed(2)} L/min`;
  let detailedFindings = "";
  
  if (avgDiff > FLOW_DIFF_CRITICAL) {
    score -= 60;
    level = "critical";
    message = "MAJOR LEAKAGE DETECTED!";
    details = `Flow mismatch: ${avgDiff.toFixed(2)} L/min avg`;
    detailedFindings = `Flow difference of ${latestDiff.toFixed(1)} L/min indicates pipe leakage. Immediate inspection required.`;
  } else if (avgDiff > FLOW_DIFF_WARNING) {
    score -= 35;
    level = "high";
    message = "Leakage suspected";
    detailedFindings = `Persistent flow difference of ${avgDiff.toFixed(1)} L/min suggests possible leak.`;
  } else if (avgDiff > FLOW_DIFF_MINOR) {
    score -= 10;
    level = "medium";
    message = "Minor flow discrepancy";
    details = `Monitor trend - ${avgDiff.toFixed(1)} L/min difference`;
  }
  
  if (majorLeakageEvents > data.length * 0.4) {
    score -= 15;
    message = "⚠️ Persistent flow mismatch";
  }
  
  return { score: Math.max(0, score), level, message, details, detailedFindings };
}

function analyzePumpEfficiency(data, efficiencyTrend) {
  const efficiencies = [];
  
  for (let i = 0; i < data.length; i++) {
    const totalFlow = data[i].Flow1 + data[i].Flow2;
    const current = data[i].Current;
    if (current > 0) {
      efficiencies.push(totalFlow / current);
    }
  }
  
  const avgEfficiency = efficiencies.reduce((a,b) => a+b, 0) / efficiencies.length;
  const latestFlow = data[data.length-1].Flow1 + data[data.length-1].Flow2;
  const latestCurrent = data[data.length-1].Current;
  const latestEfficiency = latestCurrent > 0 ? latestFlow / latestCurrent : 0;
  
  let status = "Good";
  let message = "Efficiency normal";
  let suggestion = "";
  
  if (efficiencyTrend.status === 'degrading') {
    status = "Critical";
    message = "Efficiency rapidly degrading!";
    suggestion = "Pump efficiency dropping quickly. Check for blockage or wear immediately.";
  } else if (latestEfficiency < avgEfficiency * EFFICIENCY_CRITICAL || efficiencyTrend.status === 'slightly_degrading') {
    status = "Warning";
    message = "Efficiency decreasing";
    suggestion = "Check for partial blockage or wear in pump impeller.";
  } else if (latestCurrent > HIGH_CURRENT_LOW_FLOW_CURRENT && latestFlow < HIGH_CURRENT_LOW_FLOW_FLOW) {
    status = "Warning";
    message = "High current, low flow";
    suggestion = "Pump working hard but not moving water. Check for blockage or air in system.";
  } else {
    suggestion = "Pump operating efficiently";
  }
  
  return {
    efficiency: latestEfficiency,
    avgEfficiency: avgEfficiency,
    status,
    message,
    suggestion
  };
}

function analyzeVibrationImpact(data) {
  let currentSequence = 0;
  let maxSequence = 0;
  let continuousSequences = 0;
  
  for (let i = 0; i < data.length; i++) {
    if (data[i].Vibration === 1) {
      currentSequence++;
      maxSequence = Math.max(maxSequence, currentSequence);
    } else {
      if (currentSequence >= VIBRATION_SEQUENCE_LENGTH) {
        continuousSequences++;
      }
      currentSequence = 0;
    }
  }
  if (currentSequence >= VIBRATION_SEQUENCE_LENGTH) continuousSequences++;
  
  const alertCount = data.filter(d => d.Vibration === 1).length;
  const alertPercentage = (alertCount / data.length * 100);
  const currentSequenceLength = getCurrentSequenceLength(data);
  const isCurrentlyVibrating = data[data.length-1].Vibration === 1;
  
  let pattern = "none";
  let patternMessage = "No vibration detected";
  let detailedFindings = "";
  let score = 100;
  
  if (maxSequence >= VIBRATION_CONTINUOUS_SEQUENCE || (isCurrentlyVibrating && currentSequenceLength >= VIBRATION_FREQUENT_SEQUENCE)) {
    pattern = "continuous";
    patternMessage = "⚠️ CONTINUOUS VIBRATION - Mechanical issue!";
    detailedFindings = `Continuous vibration detected for ${currentSequenceLength} consecutive readings. Immediate inspection required.`;
    score -= 50;
  } else if (maxSequence >= VIBRATION_FREQUENT_SEQUENCE || continuousSequences >= 3) {
    pattern = "frequent";
    patternMessage = "🔔 Frequent vibration episodes";
    detailedFindings = `Multiple vibration episodes detected (${continuousSequences} continuous sequences). Schedule mechanical inspection.`;
    score -= 30;
  } else if (alertPercentage > VIBRATION_OCCASIONAL_PERCENT) {
    pattern = "occasional";
    patternMessage = "⚠️ Occasional vibration detected";
    detailedFindings = `${alertCount} vibration events in ${data.length} readings. Monitor closely.`;
    score -= 15;
  } else if (alertPercentage > VIBRATION_MINOR_PERCENT) {
    pattern = "minor";
    patternMessage = "Minor vibration detected";
    score -= 5;
  }
  
  return { 
    alertCount, 
    pattern, 
    patternMessage, 
    detailedFindings,
    score: Math.max(0, 100 - score)
  };
}

function getCurrentSequenceLength(data) {
  let length = 0;
  for (let i = data.length - 1; i >= 0; i--) {
    if (data[i].Vibration === 1) length++;
    else break;
  }
  return length;
}

function calculateMaintenanceScore(thermalRisk, spikeAnalysis, leakageAnalysis, efficiencyAnalysis, vibrationAnalysis, temperatureTrend, currentTrend) {
  let score = 100;
  
  score -= (100 - thermalRisk.score) * 0.25;
  score -= (100 - spikeAnalysis.score) * 0.2;
  score -= (100 - leakageAnalysis.score) * 0.25;
  score -= (100 - vibrationAnalysis.score) * 0.2;
  
  if (temperatureTrend.ratePerHour > TEMP_RATE_WARNING) score -= 10;
  if (currentTrend.ratePerHour > CURRENT_RATE_WARNING) score -= 10;
  
  if (efficiencyAnalysis.status === "Warning") score -= 15;
  if (efficiencyAnalysis.status === "Critical") score -= 30;
  
  return Math.max(0, Math.min(100, Math.round(score)));
}

function analyzeTrends(data, temperatureTrend, currentTrend, correlationTrend) {
  const last10 = data.slice(-10);
  if (last10.length < 5) {
    return { prediction: "Need more data", recommendation: "Insufficient data" };
  }
  
  const tempLast = last10[last10.length-1].Temperature;
  const currentLast = last10[last10.length-1].Current;
  
  let prediction = "Normal operation expected";
  let recommendation = "Continue monitoring";
  
  if (correlationTrend.status === 'both_rising') {
    prediction = "Failure risk within 48 hours if trend continues";
    recommendation = "IMMEDIATE ACTION: Schedule maintenance today";
  } else if (temperatureTrend.status === 'rising_significant') {
    const hoursToCritical = ((TEMP_CRITICAL - tempLast) / temperatureTrend.ratePerHour).toFixed(0);
    prediction = `Temperature will reach critical in ~${hoursToCritical} hours`;
    recommendation = "Check cooling system and reduce load";
  } else if (currentTrend.status === 'rising_significant') {
    const hoursToCritical = ((CURRENT_CRITICAL - currentLast) / currentTrend.ratePerHour).toFixed(0);
    prediction = `Current will reach limit in ~${hoursToCritical} hours`;
    recommendation = "Check for developing blockage";
  } else if (temperatureTrend.status === 'rising_slight') {
    prediction = "Gradual temperature increase - monitor trend";
    recommendation = "Schedule preventive maintenance soon";
  }
  
  return { prediction, recommendation };
}

function getHealthClass(score) {
  if (score < HEALTH_CRITICAL) return 'health-critical';
  if (score < HEALTH_URGENT) return 'health-warning';
  if (score < HEALTH_WARNING) return 'health-caution';
  return 'health-good';
}

function getDegradationRate(temperatureTrend, currentTrend) {
  if (temperatureTrend.ratePerHour > TEMP_RATE_CRITICAL && currentTrend.ratePerHour > CURRENT_RATE_CRITICAL) {
    return "CRITICAL - Rapid degradation";
  } else if (temperatureTrend.ratePerHour > TEMP_RATE_WARNING || currentTrend.ratePerHour > CURRENT_RATE_WARNING) {
    return "High - Action needed soon";
  } else if (temperatureTrend.ratePerHour > TEMP_RATE_WARNING/2 || currentTrend.ratePerHour > CURRENT_RATE_WARNING/2) {
    return "Moderate - Monitor closely";
  }
  return "Low - Normal operation";
}

function getMaintenanceRecommendation(score, vibrationAnalysis, thermalRisk, temperatureTrend, currentTrend) {
  if (score < HEALTH_CRITICAL) return "⚠️ CRITICAL - Stop pump immediately! Multiple system failures detected.";
  if (score < HEALTH_URGENT) return "🔴 URGENT - Schedule maintenance within 24 hours";
  if (temperatureTrend.ratePerHour > TEMP_RATE_CRITICAL && currentTrend.ratePerHour > CURRENT_RATE_CRITICAL) return "🚨 RAPID DEGRADATION - Immediate inspection required";
  if (temperatureTrend.ratePerHour > TEMP_RATE_CRITICAL) return "🌡️ RAPID TEMPERATURE RISE - Check cooling system NOW";
  if (currentTrend.ratePerHour > CURRENT_RATE_CRITICAL) return "⚡ CURRENT INCREASING - Check for blockage developing";
  if (vibrationAnalysis.pattern === "continuous") return "🔧 CONTINUOUS VIBRATION - Check bearings and alignment immediately";
  if (vibrationAnalysis.pattern === "frequent") return "📅 Schedule mechanical inspection this week";
  if (thermalRisk.level === "high") return "🌡️ Inspect cooling system and reduce duty cycle";
  if (score < HEALTH_WARNING) return "⚠️ Schedule preventive maintenance soon";
  return "✅ System operating normally - Routine maintenance on schedule";
}