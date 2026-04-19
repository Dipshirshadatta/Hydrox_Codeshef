// index.js or App.jsx
import './styles.css';


import { useEffect, useState } from "react";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import Charts from "./components/Charts";
import Analysis from "./components/Analysis";
import Alerts from "./components/Alerts";
import Stats from "./components/Stats";
import Loader from "./components/Loader";

// ========== CONFIGURATION ==========
const API_URL = "https://your-api-endpoint.com/pub"; // 🔴 REPLACE WITH YOUR ACTUAL API URL
const REFRESH_INTERVAL = 5000000; // 5 minutes in milliseconds
const DEFAULT_DEVICE = "pump_0";

export default function App() {
  const [device, setDevice] = useState(DEFAULT_DEVICE);
  const [data, setData] = useState([]);
  const [view, setView] = useState("chart"); // 'chart' or 'analysis'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Try to fetch from API
      let jsonData = null;
      let fromCache = false;
      
      if (isOnline) {
        try {
          const response = await fetch(`${API_URL}?device=${device}`);
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          
          jsonData = await response.json();
        } catch (fetchError) {
          console.warn("API fetch failed, trying cache:", fetchError);
          fromCache = true;
        }
      }
      
      // If fetch failed or offline, try cache
      if (!jsonData || jsonData.length === 0) {
        const cached = localStorage.getItem(device);
        if (cached) {
          jsonData = JSON.parse(cached);
          fromCache = true;
          setError(`Using cached data (offline mode)`);
        } else {
          throw new Error("No data available online or in cache");
        }
      }
      
      // Ensure data is array and sort by timestamp
      if (Array.isArray(jsonData) && jsonData.length > 0) {
        const sortedData = [...jsonData].sort((a, b) => a.TS - b.TS);
        setData(sortedData);
        
        // Save to cache
        localStorage.setItem(device, JSON.stringify(sortedData));
        setLastUpdated(new Date());
        
        if (fromCache) {
          setTimeout(() => setError(null), 3000);
        }
      } else {
        setData([]);
        setError("No data available for this device");
      }
      
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setError(err.message || "Failed to load data");
      
      // Try to load from cache as fallback
      const cached = localStorage.getItem(device);
      if (cached) {
        setData(JSON.parse(cached));
        setError(`Using cached data - ${err.message}`);
        setTimeout(() => setError(null), 3000);
      }
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch and refresh interval
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [device, isOnline]);

  // Handle device search
  const handleDeviceSearch = (newDevice) => {
    if (newDevice && newDevice !== device) {
      setDevice(newDevice);
      setData([]);
      setError(null);
    }
  };

  return (
    <div className="app">
      <div className="app-container">
        {/* Header */}
        <Header />
        
        {/* Search Bar */}
        <SearchBar setDevice={handleDeviceSearch} />
        
        {/* Online Status Indicator */}
        {!isOnline && (
          <div className="offline-banner">
            <span className="offline-icon">📡</span>
            <span>Offline Mode - Showing cached data</span>
          </div>
        )}
        
        {/* Error Banner */}
        {error && (
          <div className="error-banner">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
            <button onClick={() => setError(null)} className="error-close">✕</button>
          </div>
        )}
        
        {/* Last Updated Info */}
        {lastUpdated && !loading && data.length > 0 && (
          <div className="last-updated">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </div>
        )}
        
        {/* View Toggle Buttons */}
        <div className="view-toggle">
          <button
            onClick={() => setView("chart")}
            className={`toggle-btn ${view === "chart" ? "toggle-btn-active" : ""}`}
          >
            <span className="toggle-icon">📊</span>
            Charts
          </button>
          <button
            onClick={() => setView("analysis")}
            className={`toggle-btn ${view === "analysis" ? "toggle-btn-active" : ""}`}
          >
            <span className="toggle-icon">🧠</span>
            Analysis
          </button>
        </div>
        
        {/* Alerts Section */}
        {data.length > 0 && <Alerts data={data} />}
        
        {/* Stats Section */}
        {data.length > 0 && <Stats data={data} />}
        
        {/* Main Content */}
        {loading ? (
          <Loader text={`Loading data for ${device}...`} />
        ) : data.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3 className="empty-title">No Data Available</h3>
            <p className="empty-text">
              No data found for device: <strong>{device}</strong>
            </p>
            <p className="empty-hint">
              Try searching for a different device ID or check your connection
            </p>
          </div>
        ) : (
          <div className="main-content">
            {view === "chart" ? (
              <Charts data={data} />
            ) : (
              <Analysis data={data} />
            )}
          </div>
        )}
        
        {/* Footer */}
        <footer className="footer">
          <div className="footer-content">
            <div className="footer-info">
              <span className="footer-icon">⚡</span>
              <span>HydroX Industrial Monitoring Platform</span>
            </div>
            <div className="footer-stats">
              <span>Device: {device}</span>
              <span>Data points: {data.length}</span>
              <span>Status: {isOnline ? '🟢 Online' : '🔴 Offline'}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}