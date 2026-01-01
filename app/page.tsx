'use client';

import { useEffect, useState } from 'react';

interface HealthData {
  hrv?: { avg: number };
  heartRate?: { min: number; hr_zones?: any };
  sleep?: { fragmentation_pct: number; has_deep: boolean; has_rem: boolean };
  steps?: { count: number };
  exercise?: { count: number };
  respRate?: { avg: number };
  _updated?: string;
}

export default function Home() {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const apiKey = process.env.NEXT_PUBLIC_API_KEY;
        const headers: Record<string, string> = {};
        if (apiKey) {
          headers.Authorization = `Bearer ${apiKey}`;
        }

        const response = await fetch('/api/data?days=1', { headers });

        if (!response.ok) {
          throw new Error(`Failed to fetch data: ${response.statusText}`);
        }

        const result = await response.json();

        // Get today's date and fetch today's data
        const today = new Date().toISOString().split('T')[0];
        const todayData = result[today];

        if (todayData) {
          setData(todayData);
        } else {
          setError('No data synced today. Run your iOS Shortcuts to sync health data.');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch health data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // Refresh data every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <main>
        <h1>Apple Health Dashboard</h1>
        <div className="loading">Loading your health data...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main>
        <h1>Apple Health Dashboard</h1>
        <div className="error">{error}</div>
      </main>
    );
  }

  if (!data) {
    return (
      <main>
        <h1>Apple Health Dashboard</h1>
        <div className="no-data">No health data available</div>
      </main>
    );
  }

  return (
    <main>
      <h1>Apple Health Dashboard</h1>
      <p>Today&apos;s health metrics from your Apple Watch</p>

      <div className="metrics-grid">
        {data.hrv && (
          <div className="metric-card">
            <h3>Heart Rate Variability</h3>
            <div className="value">{data.hrv.avg.toFixed(0)}</div>
            <div className="unit">ms</div>
          </div>
        )}

        {data.heartRate?.min !== undefined && (
          <div className="metric-card">
            <h3>Resting Heart Rate</h3>
            <div className="value">{data.heartRate.min.toFixed(0)}</div>
            <div className="unit">bpm</div>
          </div>
        )}

        {data.sleep && (
          <div className="metric-card">
            <h3>Sleep Quality</h3>
            <div className="value">
              {data.sleep.has_deep && data.sleep.has_rem ? 'Good' : 'Fair'}
            </div>
            <div className="unit">
              Fragmentation: {data.sleep.fragmentation_pct.toFixed(0)}%
            </div>
          </div>
        )}

        {data.steps?.count !== undefined && (
          <div className="metric-card">
            <h3>Steps</h3>
            <div className="value">{data.steps.count.toLocaleString()}</div>
            <div className="unit">steps</div>
          </div>
        )}

        {data.exercise?.count !== undefined && (
          <div className="metric-card">
            <h3>Exercise Minutes</h3>
            <div className="value">{data.exercise.count.toFixed(0)}</div>
            <div className="unit">minutes</div>
          </div>
        )}

        {data.respRate?.avg !== undefined && (
          <div className="metric-card">
            <h3>Respiratory Rate</h3>
            <div className="value">{data.respRate.avg.toFixed(1)}</div>
            <div className="unit">breaths/min</div>
          </div>
        )}
      </div>

      {data._updated && (
        <p style={{ marginTop: '30px', fontSize: '12px', color: '#999' }}>
          Last updated: {new Date(data._updated).toLocaleTimeString()}
        </p>
      )}
    </main>
  );
}
