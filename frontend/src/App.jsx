import { useMemo, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import MeetPartnersPage from './pages/MeetPartnersPage';
import CompatibilityPage from './pages/CompatibilityPage';
import ItineraryPage from './pages/ItineraryPage';
import BudgetPage from './pages/BudgetPage';
import WeatherPage from './pages/WeatherPage';
import MemoryWallPage from './pages/MemoryWallPage';
import { generateWeekendItinerary } from './utils/itineraryGenerator';

const PARTNER_STORAGE_KEY = 'weekend_blender_partner_pair';
const ITINERARY_STORAGE_KEY = 'weekend_blender_itinerary_state';

function loadJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistJson(key, value) {
  try {
    if (value) {
      localStorage.setItem(key, JSON.stringify(value));
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export default function App() {
  const [partnerPair, setPartnerPair] = useState(() => loadJson(PARTNER_STORAGE_KEY));
  const [itineraryState, setItineraryState] = useState(() =>
    loadJson(ITINERARY_STORAGE_KEY)
  );

  const updateItineraryState = (nextStateOrUpdater) => {
    setItineraryState((prev) => {
      const next =
        typeof nextStateOrUpdater === 'function'
          ? nextStateOrUpdater(prev)
          : nextStateOrUpdater;
      persistJson(ITINERARY_STORAGE_KEY, next);
      return next;
    });
  };

  const handleSavePartners = (pair) => {
    setPartnerPair(pair);
    persistJson(PARTNER_STORAGE_KEY, pair);
    // Reset itinerary state whenever partner profiles change or are cleared
    updateItineraryState(null);
  };

  const handleEnsureItinerary = () => {
    if (!partnerPair?.participant1 || !partnerPair?.participant2) return;
    updateItineraryState((prev) =>
      prev || { slotOverrides: {}, globalRotation: 0 }
    );
  };

  const handleReplaceItineraryActivity = (slotKey, activityId) => {
    updateItineraryState((prev) => {
      const base = prev || { slotOverrides: {}, globalRotation: 0 };
      return {
        ...base,
        slotOverrides: {
          ...base.slotOverrides,
          [slotKey]: activityId,
        },
      };
    });
  };

  const currentItinerary = useMemo(() => {
    if (
      !partnerPair?.participant1 ||
      !partnerPair?.participant2 ||
      !itineraryState
    ) {
      return null;
    }
    return generateWeekendItinerary(
      partnerPair,
      itineraryState.slotOverrides || {},
      itineraryState.globalRotation || 0
    );
  }, [partnerPair, itineraryState]);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/partners"
              element={
                <MeetPartnersPage
                  partnerPair={partnerPair}
                  onSavePartners={handleSavePartners}
                />
              }
            />
            <Route
              path="/compatibility"
              element={<CompatibilityPage partnerPair={partnerPair} />}
            />
            <Route
              path="/itinerary"
              element={
                <ItineraryPage
                  partnerPair={partnerPair}
                  itinerary={currentItinerary}
                  itineraryState={itineraryState}
                  onEnsureItinerary={handleEnsureItinerary}
                  onUpdateItineraryState={updateItineraryState}
                />
              }
            />
            <Route
              path="/budget"
              element={
                <BudgetPage
                  partnerPair={partnerPair}
                  itinerary={currentItinerary}
                  itineraryState={itineraryState}
                  onReplaceActivity={handleReplaceItineraryActivity}
                  onResetItineraryOverrides={() =>
                    updateItineraryState((prev) =>
                      prev ? { ...prev, slotOverrides: {} } : prev
                    )
                  }
                />
              }
            />
            <Route
              path="/weather"
              element={
                <WeatherPage
                  partnerPair={partnerPair}
                  itinerary={currentItinerary}
                  onReplaceActivity={handleReplaceItineraryActivity}
                />
              }
            />
            <Route
              path="/memories"
              element={<MemoryWallPage partnerPair={partnerPair} />}
            />
          </Routes>
        </main>
        <footer className="app-footer">
          <div className="container footer-inner">
            <span>Weekend Blender · Hackathon Full-Stack Project</span>
            <span>React + Vite · Express · MongoDB Atlas</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
