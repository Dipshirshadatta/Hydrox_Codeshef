// Charts.jsx - Pure CSS (No Tailwind)
import { useState, useMemo } from "react";

import {
  Chart as ChartJS,
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  LineElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler,
);

// ========== CONFIGURABLE VARIABLES ==========
const DEFAULT_DURATION = 60;
const CHART_HEIGHT = 280;
const POINT_RADIUS = 2;
const CHART_TENSION = 0.3;

const CURRENT_WARNING_LIMIT = 10;
const CURRENT_CRITICAL_LIMIT = 13;
const TEMP_WARNING_LIMIT = 40;
const TEMP_CRITICAL_LIMIT = 55;
const FLOW_DIFF_WARNING = 3.0;
const FLOW_DIFF_CRITICAL = 5.0;

const TIME_WINDOWS = [
  { label: "Last 5 Minutes", value: 5 },
  { label: "Last 1 Hour", value: 60 },
  { label: "Last 5 Hours", value: 300 },
  { label: "Last 10 Hours", value: 600 },
  { label: "Last 24 Hours", value: 1440 },
];

const COLORS = {
  current: "#00f5d4",
  currentBg: "rgba(0, 245, 212, 0.05)",
  temperature: "#ff6b6b",
  temperatureBg: "rgba(255, 107, 107, 0.05)",
  flow1: "rgba(32, 201, 151, 0.7)",
  flow2: "rgba(132, 94, 247, 0.7)",
  load: "#339af0",
  loadBg: "rgba(51, 154, 240, 0.1)",
  tank: "#f59f00",
  tankBg: "rgba(245, 159, 0, 0.1)",
  vibration: "#ff4d4f",
  vibrationBg: "rgba(255, 77, 79, 0.1)",
  warning: "rgba(255, 193, 7, 0.8)",
  alert: "red",
  overheat: "orange",
};

export default function Charts({ data }) {
  const [duration, setDuration] = useState(DEFAULT_DURATION);
  const [showAnalysis, setShowAnalysis] = useState(true);

  const safeData = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data
      .map((d) => ({ ...d, TS: Number(d.TS) || 0 }))
      .filter((d) => d.TS > 0)
      .sort((a, b) => a.TS - b.TS);
  }, [data]);

  if (safeData.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📊</div>
        <p>No Data Available</p>
        <p className="empty-subtext">Waiting for sensor data...</p>
      </div>
    );
  }

  const now = safeData[safeData.length - 1].TS;
  const filteredData = safeData.filter((d) => now - d.TS <= duration * 60 * 1000);

  if (filteredData.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">⏱️</div>
        <p>No data in selected time window</p>
        <p className="empty-subtext">Try increasing the time range</p>
      </div>
    );
  }

  const labels = filteredData.map((d) => {
    const date = new Date(d.TS);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  const get = (key) => filteredData.map((d) => Number(d[key]) || 0);

  const insights = calculateInsights(filteredData);
  const load = filteredData.map(
    (d) => (Number(d.Flow1 || 0) + Number(d.Flow2 || 0)) / (Number(d.Current) || 1)
  );

  const currentData = get("Current");
  const tempData = get("Temperature");
  const overloadPoints = currentData.map((v) => (v > CURRENT_WARNING_LIMIT ? v : null));
  const overheatPoints = tempData.map((v) => (v > TEMP_WARNING_LIMIT ? v : null));

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { labels: { color: "#ddd", font: { size: 11 } } },
      tooltip: { 
        mode: 'index', 
        intersect: false, 
        backgroundColor: 'rgba(0,0,0,0.8)',
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            let value = context.raw;
            if (value !== null) {
              label += `: ${value.toFixed(2)}`;
              if (context.dataset.label === 'Temperature') label += '°C';
              if (context.dataset.label === 'Current') label += 'A';
              if (context.dataset.label.includes('Flow')) label += ' L/min';
            }
            return label;
          }
        }
      },
    },
    scales: {
      x: { 
        ticks: { color: "#aaa", maxRotation: 45, minRotation: 45 }, 
        grid: { color: "rgba(255,255,255,0.05)" } 
      },
      y: { 
        ticks: { color: "#aaa" }, 
        grid: { color: "rgba(255,255,255,0.05)" } 
      },
    },
  };

  return (
    <div className="charts-page">
      {/* Header Controls */}
      <div className="charts-header">
        <div>
          <h3 className="charts-title">📈 Real-Time Monitoring Dashboard</h3>
          <p className="charts-subtitle">
            {filteredData.length} data points | Last update: {new Date(now).toLocaleTimeString()}
          </p>
        </div>
        <div className="charts-controls">
          <select
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="charts-select"
          >
            {TIME_WINDOWS.map(window => (
              <option key={window.value} value={window.value}>{window.label}</option>
            ))}
          </select>
          <button
            onClick={() => setShowAnalysis(!showAnalysis)}
            className="btn btn-outline btn-sm"
          >
            {showAnalysis ? "📊 Hide Analysis" : "🔍 Show Analysis"}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatCard title="Current" value={`${currentData[currentData.length-1]?.toFixed(1) || 0}A`} status={currentData[currentData.length-1] > CURRENT_WARNING_LIMIT ? "warning" : "normal"} icon="⚡" />
        <StatCard title="Temperature" value={`${tempData[tempData.length-1]?.toFixed(1) || 0}°C`} status={tempData[tempData.length-1] > TEMP_WARNING_LIMIT ? "warning" : "normal"} icon="🌡️" />
        <StatCard title="Flow1" value={`${get("Flow1")[get("Flow1").length-1]?.toFixed(1) || 0} L/min`} icon="🚰" />
        <StatCard title="Flow2" value={`${get("Flow2")[get("Flow2").length-1]?.toFixed(1) || 0} L/min`} icon="💧" />
        <StatCard title="Tank Height" value={`${get("TankHeight")[get("TankHeight").length-1]?.toFixed(1) || 0}m`} icon="🛢️" />
        <StatCard title="Vibration" value={get("Vibration")[get("Vibration").length-1] === 1 ? "ALERT" : "OK"} status={get("Vibration")[get("Vibration").length-1] === 1 ? "critical" : "normal"} icon="📳" />
      </div>

      {/* Analysis Insights Panel */}
      {showAnalysis && (
        <div className="insights-panel">
          <h4 className="insights-title">🔍 Real-Time Analysis Insights</h4>
          <div className="insights-grid">
            <InsightCard 
              title="Current Status" 
              value={insights.currentStatus.value}
              status={insights.currentStatus.status}
              recommendation={insights.currentStatus.recommendation}
              icon="⚡"
            />
            <InsightCard 
              title="Temperature Status" 
              value={insights.tempStatus.value}
              status={insights.tempStatus.status}
              recommendation={insights.tempStatus.recommendation}
              icon="🌡️"
            />
            <InsightCard 
              title="Flow Difference" 
              value={insights.flowDiff.value}
              status={insights.flowDiff.status}
              recommendation={insights.flowDiff.recommendation}
              icon="💧"
            />
            <InsightCard 
              title="Pump Efficiency" 
              value={insights.efficiency.value}
              status={insights.efficiency.status}
              recommendation={insights.efficiency.recommendation}
              icon="⚙️"
            />
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Current Chart */}
        <div className="chart-card">
          <h4 className="chart-card-title">⚡ Current Draw</h4>
          <p className="chart-card-subtitle">Amperes (A) - Warning &gt; {CURRENT_WARNING_LIMIT}A | Critical &gt; {CURRENT_CRITICAL_LIMIT}A</p>
          <div style={{ height: `${CHART_HEIGHT}px` }}>
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "Current",
                    data: currentData,
                    borderColor: COLORS.current,
                    backgroundColor: COLORS.currentBg,
                    fill: true,
                    tension: CHART_TENSION,
                    pointRadius: POINT_RADIUS,
                    pointHoverRadius: 5,
                  },
                  {
                    label: `Warning Limit (${CURRENT_WARNING_LIMIT}A)`,
                    data: new Array(labels.length).fill(CURRENT_WARNING_LIMIT),
                    borderColor: COLORS.warning,
                    borderDash: [6, 4],
                    pointRadius: 0,
                    fill: false,
                  },
                  {
                    label: "Overload Events",
                    data: overloadPoints,
                    pointBackgroundColor: COLORS.alert,
                    pointRadius: 5,
                    pointHoverRadius: 8,
                    showLine: false,
                  },
                ],
              }}
              options={chartOptions}
            />
          </div>
        </div>

        {/* Temperature Chart */}
        <div className="chart-card">
          <h4 className="chart-card-title">🌡️ Temperature</h4>
          <p className="chart-card-subtitle">Degrees Celsius (°C) - Warning &gt; {TEMP_WARNING_LIMIT}°C | Critical &gt; {TEMP_CRITICAL_LIMIT}°C</p>
          <div style={{ height: `${CHART_HEIGHT}px` }}>
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "Temperature",
                    data: tempData,
                    borderColor: COLORS.temperature,
                    backgroundColor: COLORS.temperatureBg,
                    fill: true,
                    tension: CHART_TENSION,
                    pointRadius: POINT_RADIUS,
                  },
                  {
                    label: `Warning Limit (${TEMP_WARNING_LIMIT}°C)`,
                    data: new Array(labels.length).fill(TEMP_WARNING_LIMIT),
                    borderColor: COLORS.warning,
                    borderDash: [6, 4],
                    pointRadius: 0,
                  },
                  {
                    label: "Overheat Events",
                    data: overheatPoints,
                    pointBackgroundColor: COLORS.overheat,
                    pointRadius: 5,
                    showLine: false,
                  },
                ],
              }}
              options={chartOptions}
            />
          </div>
        </div>

        {/* Flow Comparison Chart */}
        <div className="chart-card">
          <h4 className="chart-card-title">🚰 Flow Comparison</h4>
          <p className="chart-card-subtitle">Flow Rate (L/min) - Leakage warning if difference &gt; {FLOW_DIFF_WARNING} L/min</p>
          <div style={{ height: `${CHART_HEIGHT}px` }}>
            <Bar
              data={{
                labels,
                datasets: [
                  {
                    label: "Flow 1 (Inlet)",
                    data: get("Flow1"),
                    backgroundColor: COLORS.flow1,
                    borderRadius: 4,
                  },
                  {
                    label: "Flow 2 (Outlet)",
                    data: get("Flow2"),
                    backgroundColor: COLORS.flow2,
                    borderRadius: 4,
                  },
                ],
              }}
              options={chartOptions}
            />
          </div>
        </div>

        {/* Load Chart */}
        <div className="chart-card">
          <h4 className="chart-card-title">⚙️ Pump Load</h4>
          <p className="chart-card-subtitle">Load Factor (Flow/Current) - Higher is better</p>
          <div style={{ height: `${CHART_HEIGHT}px` }}>
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "Load",
                    data: load,
                    borderColor: COLORS.load,
                    backgroundColor: COLORS.loadBg,
                    fill: true,
                    tension: CHART_TENSION,
                    pointRadius: POINT_RADIUS,
                  },
                ],
              }}
              options={chartOptions}
            />
          </div>
        </div>

        {/* Tank Height Chart */}
        <div className="chart-card">
          <h4 className="chart-card-title">🛢️ Tank Level</h4>
          <p className="chart-card-subtitle">Height (meters)</p>
          <div style={{ height: `${CHART_HEIGHT}px` }}>
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "Tank Height",
                    data: get("TankHeight"),
                    borderColor: COLORS.tank,
                    backgroundColor: COLORS.tankBg,
                    fill: true,
                    tension: CHART_TENSION,
                    pointRadius: POINT_RADIUS,
                  },
                ],
              }}
              options={chartOptions}
            />
          </div>
        </div>

        {/* Vibration Chart */}
        <div className="chart-card">
          <h4 className="chart-card-title">📳 Vibration</h4>
          <p className="chart-card-subtitle">Status (0=OK, 1=Alert) - Any alert indicates mechanical issue</p>
          <div style={{ height: `${CHART_HEIGHT}px` }}>
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "Vibration",
                    data: get("Vibration"),
                    borderColor: COLORS.vibration,
                    backgroundColor: COLORS.vibrationBg,
                    stepped: true,
                    pointRadius: 3,
                    pointBorderColor: COLORS.vibration,
                  },
                ],
              }}
              options={chartOptions}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="charts-footer">
        <p>⚠️ Red markers indicate alert conditions | Dashed lines show warning thresholds | Hover on charts for detailed values</p>
      </div>
    </div>
  );
}

// ========== HELPER COMPONENTS ==========

function StatCard({ title, value, status = "normal", icon }) {
  const getStatusClass = () => {
    if (status === "critical") return "stat-card stat-card-critical";
    if (status === "warning") return "stat-card stat-card-warning";
    return "stat-card";
  };
  
  return (
    <div className={getStatusClass()}>
      <div className="stat-card-header">
        <span className="stat-card-icon">{icon}</span>
        <span className="stat-card-title">{title}</span>
      </div>
      <div className="stat-card-value">{value}</div>
    </div>
  );
}

function InsightCard({ title, value, status, recommendation, icon }) {
  const getStatusClass = () => {
    if (status === "critical") return "insight-card insight-critical";
    if (status === "warning") return "insight-card insight-warning";
    if (status === "good") return "insight-card insight-good";
    return "insight-card";
  };
  
  return (
    <div className={getStatusClass()}>
      <div className="insight-card-header">
        <span className="insight-card-icon">{icon}</span>
        <span className="insight-card-title">{title}</span>
      </div>
      <div className="insight-card-value">{value}</div>
      <div className="insight-card-recommendation">{recommendation}</div>
    </div>
  );
}

// ========== ANALYSIS CALCULATIONS ==========

function calculateInsights(data) {
  if (!data.length) return {};
  
  const latest = data[data.length-1];
  const avgCurrent = data.reduce((a,b) => a + b.Current, 0) / data.length;
  const avgTemp = data.reduce((a,b) => a + b.Temperature, 0) / data.length;
  const avgFlowDiff = data.reduce((a,b) => a + Math.abs(b.Flow1 - b.Flow2), 0) / data.length;
  
  // Current Status
  let currentStatus = { value: `${latest.Current.toFixed(1)}A`, status: "normal", recommendation: "" };
  if (latest.Current > CURRENT_CRITICAL_LIMIT) {
    currentStatus.status = "critical";
    currentStatus.recommendation = "CRITICAL: Reduce load immediately!";
  } else if (latest.Current > CURRENT_WARNING_LIMIT) {
    currentStatus.status = "warning";
    currentStatus.recommendation = "High current draw - monitor closely";
  } else if (latest.Current > avgCurrent * 1.2) {
    currentStatus.status = "warning";
    currentStatus.recommendation = "Current above average - check for issues";
  } else {
    currentStatus.recommendation = "Current draw normal";
  }
  
  // Temperature Status
  let tempStatus = { value: `${latest.Temperature.toFixed(1)}°C`, status: "normal", recommendation: "" };
  if (latest.Temperature > TEMP_CRITICAL_LIMIT) {
    tempStatus.status = "critical";
    tempStatus.recommendation = "CRITICAL: Overheating! Check cooling!";
  } else if (latest.Temperature > TEMP_WARNING_LIMIT) {
    tempStatus.status = "warning";
    tempStatus.recommendation = "High temperature - check ventilation";
  } else if (latest.Temperature > avgTemp * 1.15) {
    tempStatus.status = "warning";
    tempStatus.recommendation = "Temperature rising - monitor trend";
  } else {
    tempStatus.recommendation = "Temperature normal";
  }
  
  // Flow Difference
  const flowDiff = Math.abs(latest.Flow1 - latest.Flow2);
  let flowStatus = { value: `${flowDiff.toFixed(1)} L/min`, status: "normal", recommendation: "" };
  if (flowDiff > FLOW_DIFF_CRITICAL) {
    flowStatus.status = "critical";
    flowStatus.recommendation = "MAJOR LEAKAGE suspected! Inspect pipes!";
  } else if (flowDiff > FLOW_DIFF_WARNING) {
    flowStatus.status = "warning";
    flowStatus.recommendation = "Possible leakage - check connections";
  } else if (flowDiff > avgFlowDiff * 1.5) {
    flowStatus.status = "warning";
    flowStatus.recommendation = "Flow difference increasing - monitor";
  } else {
    flowStatus.recommendation = "Flow sensors consistent";
  }
  
  // Pump Efficiency
  const efficiency = (latest.Flow1 + latest.Flow2) / (latest.Current || 1);
  let efficiencyStatus = { value: efficiency.toFixed(2), status: "normal", recommendation: "" };
  if (latest.Current > 10 && (latest.Flow1 + latest.Flow2) < 8) {
    efficiencyStatus.status = "critical";
    efficiencyStatus.recommendation = "High current, low flow - Check for blockage!";
  } else if (efficiency < 0.5) {
    efficiencyStatus.status = "warning";
    efficiencyStatus.recommendation = "Efficiency low - possible wear or blockage";
  } else if (efficiency < 0.8) {
    efficiencyStatus.status = "warning";
    efficiencyStatus.recommendation = "Efficiency below optimal - schedule check";
  } else {
    efficiencyStatus.recommendation = "Pump operating efficiently";
  }
  
  return {
    currentStatus,
    tempStatus,
    flowDiff: flowStatus,
    efficiency: efficiencyStatus,
  };
}