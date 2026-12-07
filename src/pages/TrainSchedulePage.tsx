import React, { useMemo, useState } from 'react';
import { CalendarClock, Info, RotateCcw, Train } from 'lucide-react';
import type { TrainScheduleItem, TrainStatus } from '../types/railway';
import { getTrainStatusClass } from '../utils/formatters';

interface TrainSchedulePageProps {
  trains: TrainScheduleItem[];
}

export const TrainSchedulePage: React.FC<TrainSchedulePageProps> = ({ trains }) => {
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TrainStatus>('all');

  const filteredTrains = useMemo(() => {
    return trains.filter((train) => {
      const matchesPlatform =
        platformFilter === 'all' ||
        train.platformNumber === Number(platformFilter);
      const matchesStatus =
        statusFilter === 'all' || train.status === statusFilter;
      return matchesPlatform && matchesStatus;
    });
  }, [trains, platformFilter, statusFilter]);

  const resetFilters = () => {
    setPlatformFilter('all');
    setStatusFilter('all');
  };

  return (
    <>
      <div className="notice-banner">
        <Info size={16} style={{ flexShrink: 0 }} />
        <span>
          <strong>Sample Demonstration Schedule:</strong> Train numbers, routes, arrival times, and delays shown here are local sample data—not live railway timetable feeds.
        </span>
      </div>

      <section className="glass-card">
        <div className="card-header-row" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2 className="card-title">
              <CalendarClock size={18} color="#38bdf8" />
              <span>Upcoming Platform Arrivals</span>
            </h2>
            <p className="card-caption">
              Showing {filteredTrains.length} of {trains.length} sample scheduled trains.
            </p>
          </div>

          <div className="filter-bar">
            <select
              aria-label="Filter by platform"
              className="select-field"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
            >
              <option value="all">All Platforms</option>
              <option value="1">Platform 1</option>
              <option value="2">Platform 2</option>
              <option value="3">Platform 3</option>
              <option value="4">Platform 4</option>
            </select>

            <select
              aria-label="Filter by train status"
              className="select-field"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | TrainStatus)
              }
            >
              <option value="all">All Statuses</option>
              <option value="On Time">On Time</option>
              <option value="Approaching">Approaching</option>
              <option value="Boarding">Boarding</option>
              <option value="Delayed">Delayed</option>
            </select>

            {(platformFilter !== 'all' || statusFilter !== 'all') && (
              <button type="button" className="btn" onClick={resetFilters}>
                <RotateCcw size={14} />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        {filteredTrains.length === 0 ? (
          <div className="empty-state">
            <Train size={28} color="#64748b" />
            <p>No sample trains match the selected platform and status filters.</p>
            <button type="button" className="btn btn-outline-blue" onClick={resetFilters}>
              Reset Schedule Filters
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Train Number</th>
                  <th>Train Name</th>
                  <th>Platform</th>
                  <th>Scheduled Arrival</th>
                  <th>Estimated Arrival</th>
                  <th>Delay</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredTrains.map((train) => (
                  <tr key={train.id}>
                    <td className="mono-num" style={{ fontWeight: 600, color: '#7dd3fc' }}>
                      {train.trainNumber}
                    </td>
                    <td>{train.trainName}</td>
                    <td className="mono-num">Platform {train.platformNumber}</td>
                    <td className="mono-num">{train.scheduledArrival}</td>
                    <td className="mono-num">{train.estimatedArrival}</td>
                    <td
                      className="mono-num"
                      style={{
                        color: train.delayMinutes > 0 ? '#fdba74' : '#86efac',
                        fontWeight: 600,
                      }}
                    >
                      {train.delayMinutes > 0 ? `+${train.delayMinutes} min` : '0 min'}
                    </td>
                    <td>
                      <span className={`badge ${getTrainStatusClass(train.status)}`}>
                        {train.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
};
