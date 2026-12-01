import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CloudSun,
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  Snowflake,
  CloudFog,
  MapPin,
  Search,
  Calendar,
  Droplets,
  Wind,
  Thermometer,
  Trees,
  Home,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  addDaysToDateString,
  fetchWeatherForCity,
  getUpcomingSaturdayDate,
} from '../utils/weatherService';
import { getWeatherAlternativesForSlot } from '../utils/itineraryGenerator';
import './WeatherPage.css';

const WEATHER_ICONS = {
  sun: Sun,
  'cloud-sun': CloudSun,
  cloud: Cloud,
  rain: CloudRain,
  storm: CloudLightning,
  snow: Snowflake,
  fog: CloudFog,
};

function formatHumanDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatInr(amount) {
  return new Intl.NumberFormat('en-IN').format(amount);
}

export default function WeatherPage({
  partnerPair,
  itinerary,
  onReplaceActivity,
}) {
  const defaultCity = partnerPair?.participant1?.location || '';
  const p2City = partnerPair?.participant2?.location || '';

  const [cityInput, setCityInput] = useState(defaultCity);
  const [selectedStartDate, setSelectedStartDate] = useState(() =>
    getUpcomingSaturdayDate()
  );
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [swapToast, setSwapToast] = useState('');

  const loadWeather = useCallback(async (cityToFetch) => {
    const trimmed = cityToFetch.trim();
    if (!trimmed) {
      setErrorMsg('Enter a city name to fetch live Open-Meteo weather.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const result = await fetchWeatherForCity(trimmed);
      setWeatherData(result);
    } catch (err) {
      setWeatherData(null);
      setErrorMsg(
        err.response?.data?.reason ||
          err.message ||
          'Unable to fetch weather right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (defaultCity) {
      setCityInput(defaultCity);
      loadWeather(defaultCity);
    }
  }, [defaultCity, loadWeather]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    loadWeather(cityInput);
  };

  const handleQuickCity = (city) => {
    setCityInput(city);
    loadWeather(city);
  };

  const forecastDateRange = useMemo(() => {
    if (!weatherData?.daily?.length) return null;
    const minDate = weatherData.daily[0].date;
    const maxDate =
      weatherData.daily.length >= 2
        ? weatherData.daily[weatherData.daily.length - 2].date
        : weatherData.daily[0].date;
    return { minDate, maxDate };
  }, [weatherData]);

  const effectiveStartDate = useMemo(() => {
    if (!forecastDateRange) return selectedStartDate;
    if (selectedStartDate < forecastDateRange.minDate) {
      return forecastDateRange.minDate;
    }
    if (selectedStartDate > forecastDateRange.maxDate) {
      return forecastDateRange.maxDate;
    }
    return selectedStartDate;
  }, [forecastDateRange, selectedStartDate]);

  const selectedDaysForecast = useMemo(() => {
    if (!weatherData?.daily?.length) return [];
    const day2Date = addDaysToDateString(effectiveStartDate, 1);
    const day1 = weatherData.daily.find((d) => d.date === effectiveStartDate);
    const day2 = weatherData.daily.find((d) => d.date === day2Date);

    return [
      day1 ? { dayLabel: 'Saturday', ...day1 } : null,
      day2 ? { dayLabel: 'Sunday', ...day2 } : null,
    ].filter(Boolean);
  }, [weatherData, effectiveStartDate]);

  const handleApplyWeatherSwap = (slotKey, alt) => {
    onReplaceActivity(slotKey, alt.id);
    setSwapToast(
      `Updated ${slotKey.replace('-', ' ')} to "${alt.name}" (${alt.environment}).`
    );
  };

  const CurrentIcon =
    WEATHER_ICONS[weatherData?.current?.icon] || CloudSun;

  const thisSaturday = getUpcomingSaturdayDate();
  const nextSaturday = addDaysToDateString(thisSaturday, 7);

  return (
    <div className="container weather-page">
      <header className="weather-header animate-fade-up">
        <div>
          <div className="weather-pill">
            <CloudSun size={15} />
            <span>Phase 5 · Weather-Aware Weekend Planner</span>
          </div>
          <h1>Live Forecasts &amp; Weather-Smart Plans</h1>
          <p className="weather-subtitle">
            Powered by free Open-Meteo Geocoding &amp; Forecast APIs—no API key
            needed. Check real weather for your weekend dates and adapt indoor or
            outdoor plans.
          </p>
        </div>
      </header>

      <section className="weather-controls-card animate-fade-up">
        <form className="weather-search-form" onSubmit={handleSearchSubmit}>
          <div className="control-group city-group">
            <label htmlFor="weather-city-input">City or Location</label>
            <div className="weather-input-wrap">
              <MapPin size={16} />
              <input
                id="weather-city-input"
                type="text"
                placeholder="e.g., Bengaluru, Mumbai, London"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
              />
            </div>
          </div>

          <div className="control-group date-group">
            <label htmlFor="weather-date-input">Weekend Start Date (Day 1)</label>
            <div className="weather-input-wrap">
              <Calendar size={16} />
              <input
                id="weather-date-input"
                type="date"
                value={effectiveStartDate}
                min={forecastDateRange?.minDate}
                max={forecastDateRange?.maxDate}
                onChange={(e) => setSelectedStartDate(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="fetch-weather-btn"
            disabled={loading}
          >
            {loading ? (
              <RefreshCw size={16} className="spin" />
            ) : (
              <Search size={16} />
            )}
            <span>{loading ? 'Fetching...' : 'Get Live Weather'}</span>
          </button>
        </form>

        <div className="quick-chips-row">
          {(defaultCity || p2City) && (
            <div className="quick-chip-group">
              <span>Partner Cities:</span>
              {defaultCity && (
                <button
                  type="button"
                  className="quick-chip"
                  onClick={() => handleQuickCity(defaultCity)}
                >
                  {defaultCity}
                </button>
              )}
              {p2City &&
                p2City.toLowerCase() !== defaultCity.toLowerCase() && (
                  <button
                    type="button"
                    className="quick-chip"
                    onClick={() => handleQuickCity(p2City)}
                  >
                    {p2City}
                  </button>
                )}
            </div>
          )}

          <div className="quick-chip-group">
            <span>Weekend Dates:</span>
            <button
              type="button"
              className={`quick-chip ${effectiveStartDate === thisSaturday ? 'quick-chip-active' : ''}`}
              onClick={() => setSelectedStartDate(thisSaturday)}
            >
              This Weekend ({formatHumanDate(thisSaturday)})
            </button>
            {(!forecastDateRange || nextSaturday <= forecastDateRange.maxDate) && (
              <button
                type="button"
                className={`quick-chip ${effectiveStartDate === nextSaturday ? 'quick-chip-active' : ''}`}
                onClick={() => setSelectedStartDate(nextSaturday)}
              >
                Next Weekend ({formatHumanDate(nextSaturday)})
              </button>
            )}
          </div>
        </div>
      </section>

      {errorMsg && (
        <div className="weather-error-banner" role="alert">
          <AlertTriangle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {swapToast && (
        <div className="weather-swap-toast" role="status">
          <Sparkles size={16} />
          <span>{swapToast}</span>
        </div>
      )}

      {!weatherData && !loading && !errorMsg && (
        <div className="weather-empty-box animate-fade-up">
          <CloudSun size={30} />
          <h2>Enter a city above to inspect live weekend weather</h2>
          <p>
            We&apos;ll convert the city into coordinates using Open-Meteo
            Geocoding, fetch real current and 2-day forecast temperatures, and
            recommend indoor or outdoor adjustments.
          </p>
        </div>
      )}

      {weatherData && (
        <>
          <section className="weather-overview-grid animate-fade-up">
            <article className="current-weather-card">
              <div className="card-kicker">
                <span>Current Live Conditions</span>
                <button
                  type="button"
                  className="mini-refresh"
                  onClick={() => loadWeather(weatherData.location.name)}
                  disabled={loading}
                  aria-label="Refresh weather"
                >
                  <RefreshCw size={14} className={loading ? 'spin' : ''} />
                </button>
              </div>

              <div className="location-heading">
                <h2>
                  {weatherData.location.name}
                  {weatherData.location.region
                    ? `, ${weatherData.location.region}`
                    : ''}
                </h2>
                <p>
                  {weatherData.location.country} ·{' '}
                  {weatherData.location.latitude.toFixed(2)}°,{' '}
                  {weatherData.location.longitude.toFixed(2)}°
                </p>
              </div>

              <div className="current-temp-row">
                <span className="weather-icon-orb">
                  <CurrentIcon size={32} />
                </span>
                <div>
                  <div className="big-temp">
                    {Math.round(weatherData.current.temperature)}°C
                  </div>
                  <div className="cond-label">
                    {weatherData.current.conditionLabel}
                  </div>
                </div>
              </div>

              <div className="current-metrics-grid">
                <div>
                  <small>
                    <Thermometer size={13} /> Feels Like
                  </small>
                  <strong>
                    {Math.round(weatherData.current.apparentTemperature)}°C
                  </strong>
                </div>
                <div>
                  <small>
                    <Droplets size={13} /> Humidity
                  </small>
                  <strong>{weatherData.current.humidity}%</strong>
                </div>
                <div>
                  <small>
                    <Wind size={13} /> Wind
                  </small>
                  <strong>{weatherData.current.windSpeed} km/h</strong>
                </div>
              </div>
            </article>

            <div className="weekend-forecasts-grid">
              {selectedDaysForecast.map((day) => {
                const DayIcon = WEATHER_ICONS[day.icon] || CloudSun;
                return (
                  <article key={day.date} className="day-forecast-card">
                    <div className="forecast-card-top">
                      <div>
                        <span className="forecast-kicker">
                          Selected Forecast · {day.dayLabel}
                        </span>
                        <h3>{formatHumanDate(day.date)}</h3>
                      </div>
                      <span
                        className={`suitability-badge suit-${day.suitability.status}`}
                      >
                        {day.suitability.badge}
                      </span>
                    </div>

                    <div className="forecast-temp-row">
                      <span className="forecast-icon-wrap">
                        <DayIcon size={26} />
                      </span>
                      <div>
                        <div className="forecast-range">
                          {Math.round(day.tempMin)}°C –{' '}
                          {Math.round(day.tempMax)}°C
                        </div>
                        <span className="forecast-cond">
                          {day.conditionLabel}
                        </span>
                      </div>
                    </div>

                    <div className="forecast-stats">
                      <span>
                        <Droplets size={14} /> Rain chance:{' '}
                        <b>{day.precipitationProbability}%</b>
                      </span>
                      <span>
                        <Wind size={14} /> Max wind:{' '}
                        <b>{Math.round(day.windSpeedMax)} km/h</b>
                      </span>
                    </div>

                    <p className="suitability-reason">
                      {day.suitability.reason}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="weather-planner-section animate-fade-up">
            <div className="planner-section-head">
              <div>
                <h2>Weather-Aware Plan Suggestions</h2>
                <p>
                  {itinerary
                    ? `Comparing ${partnerPair.participant1.name} & ${partnerPair.participant2.name}'s scheduled itinerary slots against the live forecast.`
                    : 'Generate partner profiles and an itinerary to check each scheduled slot against this live forecast.'}
                </p>
              </div>
              {itinerary && (
                <Link to="/itinerary" className="view-itinerary-link">
                  <span>Open Full Itinerary</span>
                  <ArrowRight size={15} />
                </Link>
              )}
            </div>

            {itinerary ? (
              <div className="planner-days-grid">
                {selectedDaysForecast.map((dayForecast) => {
                  const dayItems = itinerary.days[dayForecast.dayLabel] || [];
                  const recEnv = dayForecast.suitability.recommendedEnvironment;

                  return (
                    <div key={dayForecast.dayLabel} className="planner-day-col">
                      <div className="planner-day-title">
                        <h3>
                          {dayForecast.dayLabel} ({formatHumanDate(dayForecast.date)})
                        </h3>
                        <span
                          className={`suitability-badge suit-${dayForecast.suitability.status}`}
                        >
                          {dayForecast.suitability.badge}
                        </span>
                      </div>

                      <div className="planner-slots-list">
                        {dayItems.map((slotItem) => {
                          const needsIndoor =
                            recEnv === 'Indoor' &&
                            slotItem.environment === 'Outdoor';
                          const couldGoOutdoor =
                            recEnv === 'Outdoor' &&
                            slotItem.environment === 'Indoor';

                          const alternatives = needsIndoor
                            ? getWeatherAlternativesForSlot(
                                partnerPair,
                                itinerary,
                                slotItem.slotKey,
                                'Indoor'
                              )
                            : couldGoOutdoor
                              ? getWeatherAlternativesForSlot(
                                  partnerPair,
                                  itinerary,
                                  slotItem.slotKey,
                                  'Outdoor'
                                )
                              : [];

                          return (
                            <article
                              key={slotItem.slotKey}
                              className={`planner-slot-card ${
                                needsIndoor ? 'slot-weather-alert' : ''
                              }`}
                            >
                              <div className="slot-card-head">
                                <span className="slot-name-pill">
                                  {slotItem.slot}
                                </span>
                                <span className="env-pill">
                                  {slotItem.environment === 'Outdoor' ? (
                                    <Trees size={12} />
                                  ) : (
                                    <Home size={12} />
                                  )}
                                  {slotItem.environment}
                                </span>
                              </div>

                              <h4>{slotItem.name}</h4>

                              {needsIndoor ? (
                                <div className="weather-advice advice-warn">
                                  <AlertTriangle size={14} />
                                  <span>
                                    Outdoor slot during {dayForecast.conditionLabel.toLowerCase()} — consider switching indoors.
                                  </span>
                                </div>
                              ) : couldGoOutdoor ? (
                                <div className="weather-advice advice-tip">
                                  <Sun size={14} />
                                  <span>
                                    Weather looks great outdoors — optional outdoor swaps available below.
                                  </span>
                                </div>
                              ) : (
                                <div className="weather-advice advice-ok">
                                  <CheckCircle2 size={14} />
                                  <span>Aligned with {dayForecast.dayLabel}&apos;s forecast.</span>
                                </div>
                              )}

                              {alternatives.length > 0 && (
                                <div className="weather-alts">
                                  {alternatives.map((alt) => (
                                    <div key={alt.id} className="weather-alt-row">
                                      <div>
                                        <strong>{alt.name}</strong>
                                        <small>
                                          {alt.environment} ·{' '}
                                          {alt.costInr === 0
                                            ? 'Free'
                                            : `₹${formatInr(alt.costInr)}`}{' '}
                                          · {alt.matchReason}
                                        </small>
                                      </div>
                                      <button
                                        type="button"
                                        className="switch-env-btn"
                                        onClick={() =>
                                          handleApplyWeatherSwap(
                                            slotItem.slotKey,
                                            alt
                                          )
                                        }
                                      >
                                        Switch to {alt.environment}
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="general-weather-tips">
                {selectedDaysForecast.map((day) => (
                  <div key={day.date} className="tip-card">
                    <span
                      className={`suitability-badge suit-${day.suitability.status}`}
                    >
                      {day.dayLabel}: {day.suitability.badge}
                    </span>
                    <p>{day.suitability.reason}</p>
                    <ul>
                      {day.suitability.recommendedEnvironment === 'Indoor' ? (
                        <>
                          <li>Board game cafes, museums, or art galleries</li>
                          <li>Matinee cinema or cozy cooking session</li>
                        </>
                      ) : (
                        <>
                          <li>Morning park walks, cycling, or heritage photo trails</li>
                          <li>Botanical picnics or evening street food crawls</li>
                        </>
                      )}
                    </ul>
                  </div>
                ))}
                <div className="unlock-cta-box">
                  <p>
                    Want automatic slot-by-slot indoor/outdoor swaps synced with
                    your itinerary and budget?
                  </p>
                  <Link
                    to={partnerPair ? '/itinerary' : '/partners'}
                    className="unlock-btn"
                  >
                    <span>
                      {partnerPair
                        ? 'Generate Weekend Itinerary'
                        : 'Set Up Weekend Partners'}
                    </span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
