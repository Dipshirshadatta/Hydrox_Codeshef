import { useState, useEffect } from "react";

export default function Header() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });

  return (
    <div className="header">
      <div className="header-content">
        <div className="header-logo">
          <div className="header-icon">⚡</div>
          <div>
            <h1 className="header-title">HydroX</h1>
            <p className="header-subtitle">Industrial Monitoring</p>
          </div>
        </div>
        <div className="header-status">
          <div className="live-indicator">
            <div className="live-dot"></div>
            <span className="live-text">Live</span>
          </div>
          <div className="header-time">{formattedTime}</div>
        </div>
      </div>
    </div>
  );
}