'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Users, AlertCircle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { useStore } from '../../../store/useStore';
import { FilterSidebar } from '../../../components/matches/FilterSidebar';
import { MatchCard } from '../../../components/matches/MatchCard';
import { RequestExchangeModal } from '../../../components/matches/RequestExchangeModal';
import { LoadingSkeleton } from '../../../components/shared/LoadingSkeleton';
import { EmptyState } from '../../../components/shared/EmptyState';

export default function MatchesPage() {
  const { user } = useStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rawMatches, setRawMatches] = useState<any[]>([]);
  const [filteredMatches, setFilteredMatches] = useState<any[]>([]);

  // Filter States
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [minScore, setMinScore] = useState(0);
  const [minRating, setMinRating] = useState(1);
  const [sortBy, setSortBy] = useState('score'); // score, rating, sessions

  // Modal Booking States
  const [bookingTeacher, setBookingTeacher] = useState<any | null>(null);
  const [bookingSkillsList, setBookingSkillsList] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  // Fetch matches
  const fetchMatchesData = async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const endpoint = forceRefresh ? '/matches/refresh' : '/matches';
      const response = await api.get(endpoint);
      setRawMatches(response.data.data || []);
      if (forceRefresh) toast.success('Match compatibility cache refreshed!');
    } catch (err) {
      toast.error('Failed to load AI matches compatibility.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMatchesData();
  }, []);

  // Filter and sort logic
  useEffect(() => {
    let result = [...rawMatches];

    // Filter by Minimum Match Score
    result = result.filter((m) => m.score >= minScore);

    // Filter by Minimum Rating
    result = result.filter((m) => m.user.avgRating >= minRating || minRating === 1);

    // Filter by Skill Category
    if (selectedCategories.length > 0) {
      result = result.filter((m) =>
        m.user.skillsOffered.some((s: any) => selectedCategories.includes(s.skill.category))
      );
    }

    // Sort operations
    if (sortBy === 'score') {
      result.sort((a, b) => b.score - a.score);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.user.avgRating - a.user.avgRating);
    } else if (sortBy === 'sessions') {
      result.sort((a, b) => b.user.totalSessions - a.user.totalSessions);
    }

    setFilteredMatches(result);
  }, [rawMatches, selectedCategories, minScore, minRating, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategories([]);
    setMinScore(0);
    setMinRating(1);
    setSortBy('score');
    toast.success('Filters reset successfully');
  };

  const handleOpenBooking = (teacherUser: any, theyTeach: string[]) => {
    if ((user?.creditBalance ?? 0) < 50) {
      toast.error('You need at least 50 credits to book a session. Try teaching a session to earn credits!');
      return;
    }
    setBookingTeacher(teacherUser);
    setBookingSkillsList(theyTeach);
    setModalOpen(true);
  };

  const handleBookingSuccess = () => {
    setModalOpen(false);
    fetchMatchesData(); // reload
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header bar controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4 select-none">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            <span>Discover Exchange Partners</span>
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Discover peer matches scored by compatibility with your offered and wanted skill catalog.
          </p>
        </div>

        <button
          onClick={() => fetchMatchesData(true)}
          disabled={refreshing}
          className="btn-outline px-4 py-2 text-xs font-bold flex items-center gap-1.5 h-10 border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Sorter</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
        {/* Left Filter Sidebar */}
        <FilterSidebar
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
          minScore={minScore}
          setMinScore={setMinScore}
          minRating={minRating}
          setMinRating={setMinRating}
          sortBy={sortBy}
          setSortBy={setSortBy}
          onReset={handleResetFilters}
        />

        {/* Right Matches Grid */}
        <div className="flex-1 w-full">
          {loading ? (
            <div className="grid md:grid-cols-2 gap-4 w-full">
              <LoadingSkeleton variant="card" count={4} />
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 gap-4 w-full">
                {filteredMatches.map((match) => (
                  <MatchCard
                    key={match.user.id}
                    match={match}
                    onRequestExchange={handleOpenBooking}
                  />
                ))}
              </div>

              {filteredMatches.length === 0 && (
                <EmptyState
                  title="No compatible matches found"
                  description="Try expanding your wanted skill preferences or reducing filter restrictions (like score or ratings bounds) to discover mentors."
                  iconName="Users"
                  actionText="Reset Search Filters"
                  onActionClick={handleResetFilters}
                  className="mt-6"
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Booking proposal dialog modal */}
      {modalOpen && bookingTeacher && (
        <RequestExchangeModal
          teacher={bookingTeacher}
          skillsList={bookingSkillsList}
          onClose={() => setModalOpen(false)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
