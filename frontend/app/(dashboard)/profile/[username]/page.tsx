'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, User, MapPin, Calendar, Star, Share2, Edit3, CheckCircle, Plus, Trash2, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../../../../store/useStore';
import api from '../../../../lib/api';
import { UserAvatar } from '../../../../components/shared/UserAvatar';
import { SkillBadge } from '../../../../components/shared/SkillBadge';
import { formatDate } from '../../../../lib/utils';
import { RequestExchangeModal } from '../../../../components/matches/RequestExchangeModal';

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user: currentUser, updateUser } = useStore();
  const usernameParam = params.username as string;

  const [loading, setLoading] = useState(true);
  const [profileUser, setProfileUser] = useState<any | null>(null);

  // Edit Profile States
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');

  // Skills Management States
  const [skillsCatalog, setSkillsCatalog] = useState<any[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [selectedSkillType, setSelectedSkillType] = useState<'OFFERED' | 'WANTED'>('OFFERED');
  const [selectedSkillLevel, setSelectedSkillLevel] = useState('BEGINNER');

  // Booking Modal States
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const fetchProfileDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/users/${usernameParam}`);
      const userObj = response.data.data;
      setProfileUser(userObj);

      // Check ownership
      const isOwn = currentUser && currentUser.username.toLowerCase() === userObj.username.toLowerCase();
      setIsOwnProfile(!!isOwn);

      // Prepopulate edit forms
      setFullName(userObj.fullName);
      setBio(userObj.bio || '');
      setLocation(userObj.location || '');
    } catch (err: any) {
      toast.error('Failed to load profile details.');
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (usernameParam) {
      fetchProfileDetails();
    }
  }, [usernameParam, currentUser]);

  // Load skills catalog
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const response = await api.get('/skills');
        setSkillsCatalog(response.data.data.raw || []);
        if (response.data.data.raw?.length > 0) {
          setSelectedSkillId(response.data.data.raw[0].id);
        }
      } catch (e) {
        console.error('Failed to load skills list');
      }
    };
    fetchCatalog();
  }, []);

  // Update profile handler
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName) {
      toast.error('Name cannot be blank.');
      return;
    }

    try {
      const response = await api.put('/users/me', { fullName, bio, location });
      // Update global store
      updateUser({ fullName, bio, location });
      toast.success('Profile details updated successfully!');
      setEditOpen(false);
      fetchProfileDetails();
    } catch (e) {
      toast.error('Failed to update profile.');
    }
  };

  // Add Skill handler
  const handleAddSkill = async () => {
    if (!selectedSkillId) return;

    try {
      const endpoint = selectedSkillType === 'OFFERED' ? '/skills/me/offered' : '/skills/me/wanted';
      await api.post(endpoint, {
        skillId: selectedSkillId,
        level: selectedSkillLevel,
      });

      toast.success('Skill preferences updated successfully!');
      fetchProfileDetails();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to modify skill tags.');
    }
  };

  // Remove Skill handler
  const handleRemoveSkill = async (skillId: string, type: 'OFFERED' | 'WANTED') => {
    try {
      const endpoint = type === 'OFFERED' ? `/skills/me/offered/${skillId}` : `/skills/me/wanted/${skillId}`;
      await api.delete(endpoint);
      toast.success('Skill tag removed');
      fetchProfileDetails();
    } catch (e) {
      toast.error('Failed to delete skill tag.');
    }
  };

  // Share profile copies URL
  const handleShareProfile = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Profile URL copied to clipboard!', { icon: '📋' });
    }
  };

  if (loading || !profileUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 w-full">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <span className="text-sm font-semibold text-text-secondary animate-pulse">Loading profile credentials...</span>
      </div>
    );
  }

  // Member since date
  const memberSince = formatDate(profileUser.createdAt, 'LLLL yyyy');

  return (
    <div className="flex flex-col gap-6 md:gap-8 w-full max-w-6xl mx-auto">
      {/* 1. Header Banner */}
      <div className="glass-card p-6 md:p-8 flex flex-col md:flex-row justify-between items-center md:items-start gap-6 border border-slate-100">
        <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left min-w-0 w-full">
          <UserAvatar fullName={profileUser.fullName} avatarUrl={profileUser.avatarUrl} size="xl" />
          
          <div className="flex-1 flex flex-col gap-2 min-w-0">
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
              <h1 className="text-2xl font-extrabold text-slate-800 leading-snug truncate">
                {profileUser.fullName}
              </h1>
              <span className="text-xs font-semibold text-text-muted select-none">@{profileUser.username}</span>
            </div>

            {profileUser.location && (
              <span className="text-xs text-text-secondary font-medium flex items-center justify-center md:justify-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{profileUser.location}</span>
              </span>
            )}

            <p className="text-sm text-text-secondary leading-relaxed mt-1 max-w-xl">
              {profileUser.bio || 'This exchanger has not set a custom bio introduction yet.'}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-semibold text-text-secondary mt-1 select-none">
              <div className="flex items-center gap-0.5 text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <span>{profileUser.avgRating > 0 ? profileUser.avgRating : '0.0'}</span>
              </div>
              <span className="text-slate-200 hidden sm:inline">•</span>
              <span>{profileUser.totalReviews} reviews received</span>
              <span className="text-slate-200 hidden sm:inline">•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Joined {memberSince}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex sm:flex-col gap-2 shrink-0 w-full sm:w-auto">
          {isOwnProfile ? (
            <button
              onClick={() => setEditOpen(true)}
              className="btn-outline flex-1 py-2.5 text-xs font-bold leading-none h-10 flex items-center justify-center gap-1.5"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <button
              onClick={() => setBookingModalOpen(true)}
              className="btn-primary flex-1 py-2.5 text-xs font-bold leading-none h-10 flex items-center justify-center bg-primary"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Request Booking</span>
            </button>
          )}

          <button
            onClick={handleShareProfile}
            className="btn-ghost flex-1 py-2.5 border border-slate-200 text-xs font-bold leading-none h-10 flex items-center justify-center gap-1.5"
          >
            <Share2 className="w-4 h-4 text-slate-500" />
            <span>Share Profile</span>
          </button>
        </div>
      </div>

      {/* 2. Public Statistics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full select-none text-center">
        <div className="glass-card p-5 border border-slate-100 flex flex-col gap-1.5">
          <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Teacher Sessions</span>
          <span className="text-2xl font-extrabold text-slate-800">{profileUser.totalSessions} sessions</span>
        </div>
        <div className="glass-card p-5 border border-slate-100 flex flex-col gap-1.5">
          <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Learner Sessions</span>
          <span className="text-2xl font-extrabold text-slate-800">{profileUser.totalSessions} sessions</span>
        </div>
        <div className="glass-card p-5 border border-slate-100 flex flex-col gap-1.5">
          <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Skills Directory</span>
          <span className="text-2xl font-extrabold text-slate-800">{profileUser.skillsOffered?.length || 0} teach</span>
        </div>
        <div className="glass-card p-5 border border-slate-100 flex flex-col gap-1.5">
          <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">Wanted Skills</span>
          <span className="text-2xl font-extrabold text-slate-800">{profileUser.skillsWanted?.length || 0} learn</span>
        </div>
      </div>

      {/* 3. Skills Columns details */}
      <div className="grid md:grid-cols-2 gap-6 w-full">
        {/* Teach Skills */}
        <div className="glass-card p-6 border border-slate-100 flex flex-col gap-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
            Skills I Teach
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {profileUser.skillsOffered?.map((s: any) => (
              <div key={s.id} className="relative group">
                <SkillBadge name={s.skill.name} category={s.skill.category} level={s.level} />
                {isOwnProfile && (
                  <button
                    onClick={() => handleRemoveSkill(s.skillId, 'OFFERED')}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-danger text-white flex items-center justify-center shadow hover:bg-danger-dark opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            ))}
            {profileUser.skillsOffered?.length === 0 && (
              <span className="text-xs text-text-muted italic">No offered skills listed.</span>
            )}
          </div>
        </div>

        {/* Want Skills */}
        <div className="glass-card p-6 border border-slate-100 flex flex-col gap-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
            Skills I Want to Learn
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {profileUser.skillsWanted?.map((s: any) => (
              <div key={s.id} className="relative group">
                <SkillBadge name={s.skill.name} category={s.skill.category} level={s.level} />
                {isOwnProfile && (
                  <button
                    onClick={() => handleRemoveSkill(s.skillId, 'WANTED')}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-danger text-white flex items-center justify-center shadow hover:bg-danger-dark opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            ))}
            {profileUser.skillsWanted?.length === 0 && (
              <span className="text-xs text-text-muted italic">No wanted skills listed.</span>
            )}
          </div>
        </div>
      </div>

      {/* 4. Own Profile Skills Management Form */}
      {isOwnProfile && (
        <div className="glass-card p-6 border border-slate-100 flex flex-col gap-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
            Skill Directory Management
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            {/* Skill Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text-secondary">Select Skill Tag</label>
              <select
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                className="input-field py-2 text-xs font-semibold cursor-pointer"
              >
                {skillsCatalog.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>
            </div>

            {/* offered / wanted select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text-secondary">Preference Type</label>
              <select
                value={selectedSkillType}
                onChange={(e) => setSelectedSkillType(e.target.value as any)}
                className="input-field py-2 text-xs font-semibold cursor-pointer"
              >
                <option value="OFFERED">I Teach this skill</option>
                <option value="WANTED">I want to learn this skill</option>
              </select>
            </div>

            {/* Level select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text-secondary">Expertise Level</label>
              <select
                value={selectedSkillLevel}
                onChange={(e) => setSelectedSkillLevel(e.target.value)}
                className="input-field py-2 text-xs font-semibold cursor-pointer"
              >
                <option value="BEGINNER">Beginner Level</option>
                <option value="INTERMEDIATE">Intermediate Level</option>
                <option value="EXPERT">Expert Level</option>
              </select>
            </div>

            {/* Action */}
            <button
              onClick={handleAddSkill}
              className="btn-primary py-2 text-xs font-bold leading-none h-10 flex items-center justify-center gap-1 bg-primary w-full"
            >
              <Plus className="w-4 h-4" />
              <span>Add Skill Tag</span>
            </button>
          </div>
        </div>
      )}

      {/* 5. Reviews Testimonials received */}
      <div className="glass-card p-6 border border-slate-100 flex flex-col gap-6">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5">
          Reviews from Peer Exchangers
        </h3>

        <div className="flex flex-col gap-4">
          {profileUser.reviewsReceived?.map((r: any) => {
            const reviewDate = formatDate(r.createdAt, 'PP');
            return (
              <div
                key={r.id}
                className="flex items-start gap-4 p-4 border border-slate-100 rounded-2xl hover:scale-[1.002] transition-transform bg-slate-50/20"
              >
                <UserAvatar fullName={r.reviewer.fullName} avatarUrl={r.reviewer.avatarUrl} size="sm" />
                <div className="flex-1 flex flex-col gap-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold text-slate-800 leading-none">
                      {r.reviewer.fullName}
                    </span>
                    <span className="text-[9px] font-bold text-text-muted select-none">{reviewDate}</span>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500 mt-1 select-none">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-text-secondary mt-1.5 leading-relaxed italic">
                    "{r.comment || 'Reviewed without comments.'}"
                  </p>
                </div>
              </div>
            );
          })}

          {profileUser.reviewsReceived?.length === 0 && (
            <div className="text-center py-6 text-xs text-text-muted italic select-none">
              This exchanger has not received any reviews yet.
            </div>
          )}
        </div>
      </div>

      {/* EDIT PROFILE MODAL DIALOG */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={() => setEditOpen(false)} />
          <div className="bg-white border border-slate-100 shadow-premium rounded-3xl w-full max-w-md p-6 flex flex-col gap-5 z-10 animate-fadeIn select-none">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                Modify Profile Details
              </h3>
              <button onClick={() => setEditOpen(false)} className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-text-secondary">Full Name</label>
                <input
                  type="text"
                  placeholder="Priya Sharma"
                  className="input-field"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-text-secondary">Location</label>
                <input
                  type="text"
                  placeholder="Mumbai, India"
                  className="input-field"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-text-secondary">Short Biography</label>
                <textarea
                  placeholder="Tell others what you do and your learning goals..."
                  rows={3}
                  className="input-field py-2"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 mt-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="btn-outline px-4 py-2 text-xs font-bold h-9 flex items-center justify-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary px-5 py-2 text-xs font-bold h-9 flex items-center justify-center bg-primary"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Exchange modal */}
      {bookingModalOpen && (
        <RequestExchangeModal
          teacher={profileUser}
          skillsList={profileUser.skillsOffered?.map((s: any) => s.skill.name) || []}
          onClose={() => setBookingModalOpen(false)}
          onSuccess={() => setBookingModalOpen(false)}
        />
      )}
    </div>
  );
}

// Icon helper
function X(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2.5}
      stroke="currentColor"
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
