import { useState } from "react";

export default function SearchBar({ setDevice }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!input.trim()) return;
    
    setLoading(true);
    
    setTimeout(() => {
      const cached = localStorage.getItem(input);
      if (cached) {
        console.log(`📦 Loaded ${input} from archive`);
      }
      setDevice(input);
      setLoading(false);
    }, 500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="search-container">
      <div className="search-wrapper">
        <div className="search-input-wrapper">
          <div className="search-icon">
            {loading ? (
              <div className="loader-sm"></div>
            ) : (
              <span>🔍</span>
            )}
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search device (e.g., pump_0, motor_1)..."
            className="search-input"
          />
        </div>
        <button onClick={handleSearch} className="btn btn-primary" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>
    </div>
  );
}