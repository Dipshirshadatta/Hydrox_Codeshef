// Alerts.jsx - Pure CSS (No Tailwind)
import { useState } from "react";

// ========== CONFIGURABLE THRESHOLDS ==========
const ALERT_CONFIG = {
  // Current thresholds
  CURRENT_CRITICAL: 15,
  CURRENT_HIGH: 12,
  
  // Temperature thresholds
  TEMP_CRITICAL: 55,
  TEMP_HIGH: 45,
  TEMP_MEDIUM: 40,
  
  // Flow difference thresholds (leakage)
  FLOW_DIFF_CRITICAL: 5,
  FLOW_DIFF_HIGH: 3,
  FLOW_DIFF_MEDIUM: 2,
  
  // Efficiency thresholds
  EFFICIENCY_HIGH_CURRENT: 10,
  EFFICIENCY_LOW_FLOW: 8,
  
  // Current spike detection
  CURRENT_SPIKE_THRESHOLD: 5,
  SPIKE_WINDOW_SIZE: 5,
};

export default function Alerts({ data }) {
  const [dismissed, setDismissed] = useState(false);
  const [expandedAlert, setExpandedAlert] = useState(null);

  if (!data.length) return null;

  const d = data[data.length - 1];
  const alerts = [];

  // ========== CHECK ALL CONDITIONS ==========
  
  // 1. Vibration Check
  if (d.Vibration === 1) {
    alerts.push({
      id: 'vibration',
      type: "critical",
      icon: "🚨",
      title: "Mechanical Failure",
      message: "Immediate shutdown recommended!",
      detail: "Continuous vibration detected indicating mechanical damage",
      action: "Stop pump and inspect bearings immediately",
      timestamp: new Date().toLocaleTimeString()
    });
  }

  // 2. Current Check
  if (d.Current > ALERT_CONFIG.CURRENT_CRITICAL) {
    alerts.push({
      id: 'current_critical',
      type: "critical",
      icon: "⚡",
      title: "Critical Overload",
      message: `Current at ${d.Current}A! Reduce load immediately`,
      detail: `Current exceeds safe limit of ${ALERT_CONFIG.CURRENT_CRITICAL}A`,
      action: "Reduce load or shutdown to prevent motor damage",
      timestamp: new Date().toLocaleTimeString()
    });
  } else if (d.Current > ALERT_CONFIG.CURRENT_HIGH) {
    alerts.push({
      id: 'current_high',
      type: "high",
      icon: "⚠️",
      title: "High Load",
      message: `Current: ${d.Current}A, monitor closely`,
      detail: "Pump operating near maximum capacity",
      action: "Check for blockages or reduce flow rate",
      timestamp: new Date().toLocaleTimeString()
    });
  }

  // 3. Temperature Check
  if (d.Temperature > ALERT_CONFIG.TEMP_CRITICAL) {
    alerts.push({
      id: 'temp_critical',
      type: "critical",
      icon: "🔥",
      title: "Critical Overheating",
      message: `Temperature: ${d.Temperature}°C! Risk of motor failure`,
      detail: `Temperature exceeds ${ALERT_CONFIG.TEMP_CRITICAL}°C safe limit`,
      action: "Immediate cooling required - check ventilation",
      timestamp: new Date().toLocaleTimeString()
    });
  } else if (d.Temperature > ALERT_CONFIG.TEMP_HIGH) {
    alerts.push({
      id: 'temp_high',
      type: "high",
      icon: "🔥",
      title: "Overheating Detected",
      message: `Temperature: ${d.Temperature}°C`,
      detail: "Pump temperature above normal operating range",
      action: "Check cooling system and reduce duty cycle",
      timestamp: new Date().toLocaleTimeString()
    });
  } else if (d.Temperature > ALERT_CONFIG.TEMP_MEDIUM) {
    alerts.push({
      id: 'temp_medium',
      type: "medium",
      icon: "🌡️",
      title: "Elevated Temperature",
      message: `${d.Temperature}°C`,
      detail: "Temperature above normal but within safe limits",
      action: "Monitor trend and schedule maintenance check",
      timestamp: new Date().toLocaleTimeString()
    });
  }

  // 4. Flow Difference (Leakage Detection)
  const flowDiff = Math.abs(d.Flow1 - d.Flow2);
  if (flowDiff > ALERT_CONFIG.FLOW_DIFF_CRITICAL) {
    alerts.push({
      id: 'leakage_critical',
      type: "critical",
      icon: "💧",
      title: "Major Leakage",
      message: `Flow mismatch: ${d.Flow1} vs ${d.Flow2} L/min (Diff: ${flowDiff})`,
      detail: "Significant flow difference indicates pipe leakage",
      action: "Immediate pipe inspection required",
      timestamp: new Date().toLocaleTimeString()
    });
  } else if (flowDiff > ALERT_CONFIG.FLOW_DIFF_HIGH) {
    alerts.push({
      id: 'leakage_high',
      type: "high",
      icon: "💧",
      title: "Leakage Suspected",
      message: `Flow difference: ${flowDiff} L/min`,
      detail: "Persistent flow mismatch may indicate leak",
      action: "Check pipe connections and seals",
      timestamp: new Date().toLocaleTimeString()
    });
  } else if (flowDiff > ALERT_CONFIG.FLOW_DIFF_MEDIUM) {
    alerts.push({
      id: 'leakage_medium',
      type: "medium",
      icon: "💧",
      title: "Minor Flow Discrepancy",
      message: `${flowDiff} L/min difference`,
      detail: "Small flow variation detected",
      action: "Monitor trend for developing issues",
      timestamp: new Date().toLocaleTimeString()
    });
  }

  // 5. Pump Efficiency Issue
  const totalFlow = d.Flow1 + d.Flow2;
  if (d.Current > ALERT_CONFIG.EFFICIENCY_HIGH_CURRENT && totalFlow < ALERT_CONFIG.EFFICIENCY_LOW_FLOW) {
    alerts.push({
      id: 'efficiency',
      type: "high",
      icon: "⚠️",
      title: "Pump Inefficiency",
      message: `High current (${d.Current}A) but low flow (${totalFlow} L/min)`,
      detail: "Pump consuming power but not moving water effectively",
      action: "Check for blockage, cavitation, or impeller damage",
      timestamp: new Date().toLocaleTimeString()
    });
  }

  // 6. Current Spikes Detection
  if (data.length > ALERT_CONFIG.SPIKE_WINDOW_SIZE) {
    const recentCurrents = data.slice(-ALERT_CONFIG.SPIKE_WINDOW_SIZE).map((p) => p.Current);
    const currentSpike = Math.max(...recentCurrents) - Math.min(...recentCurrents);
    if (currentSpike > ALERT_CONFIG.CURRENT_SPIKE_THRESHOLD) {
      alerts.push({
        id: 'spike',
        type: "medium",
        icon: "⚡",
        title: "Current Fluctuations",
        message: `Range: ${currentSpike.toFixed(1)}A variation`,
        detail: "Unstable current draw detected",
        action: "Check power supply and electrical connections",
        timestamp: new Date().toLocaleTimeString()
      });
    }
  }

  // ========== NO ALERTS ==========
  if (alerts.length === 0) {
    return (
      <div className="alert alert-success">
        <div className="alert-content">
          <div className="alert-icon">✅</div>
          <div className="alert-message">
            <p className="alert-title">All Systems Normal</p>
            <p className="alert-text">Pump operating efficiently</p>
          </div>
          <div className="alert-status">
            <span className="status-dot"></span>
            <span className="status-text">Healthy</span>
          </div>
        </div>
      </div>
    );
  }

  // ========== SHOW HIGHEST PRIORITY ALERT ==========
  const priorityOrder = { critical: 0, high: 1, medium: 2 };
  const sortedAlerts = [...alerts].sort((a, b) => priorityOrder[a.type] - priorityOrder[b.type]);
  const topAlert = sortedAlerts[0];
  const alertCount = alerts.length;

  const getAlertClass = () => {
    if (topAlert.type === "critical") return "alert alert-critical";
    if (topAlert.type === "high") return "alert alert-high";
    return "alert alert-medium";
  };

  if (dismissed) {
    return (
      <button 
        onClick={() => setDismissed(false)} 
        className="alert-dismissed-btn"
      >
        🔔 {alertCount} alert(s) dismissed - Click to restore
      </button>
    );
  }

  return (
    <div className={getAlertClass()}>
      {/* Animated progress bar */}
      <div className="alert-progress-bar">
        <div className="alert-progress-fill"></div>
      </div>
      
      <div className="alert-content">
        <div className="alert-icon-wrapper">
          <div className="alert-icon-pulse">{topAlert.icon}</div>
        </div>
        
        <div className="alert-message">
          <div className="alert-header">
            <h4 className="alert-title">{topAlert.title}</h4>
            <span className="alert-badge">{alertCount} {alertCount === 1 ? 'issue' : 'issues'}</span>
          </div>
          <p className="alert-text">{topAlert.message}</p>
          <p className="alert-detail">{topAlert.detail}</p>
          
          {/* Action Buttons */}
          <div className="alert-actions">
            <button 
              onClick={() => setExpandedAlert(expandedAlert === topAlert.id ? null : topAlert.id)}
              className="alert-btn alert-btn-outline"
            >
              {expandedAlert === topAlert.id ? '▼ Hide Action' : '▶ Show Action'}
            </button>
            <button 
              onClick={() => setDismissed(true)}
              className="alert-btn alert-btn-dismiss"
            >
              Dismiss
            </button>
          </div>
          
          {/* Expanded Action */}
          {expandedAlert === topAlert.id && (
            <div className="alert-action-box">
              <div className="alert-action-icon">🔧</div>
              <div className="alert-action-content">
                <p className="alert-action-title">Recommended Action:</p>
                <p className="alert-action-text">{topAlert.action}</p>
                {alertCount > 1 && (
                  <p className="alert-other-issues">
                    + {alertCount - 1} other issue(s) detected
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
        
        <button 
          onClick={() => setDismissed(true)} 
          className="alert-close"
        >
          ✕
        </button>
      </div>
      
      {/* Timestamp */}
      <div className="alert-timestamp">{topAlert.timestamp}</div>
    </div>
  );
}