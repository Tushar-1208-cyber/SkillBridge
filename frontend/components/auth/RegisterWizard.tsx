'use client';

import React, { useState, useEffect } from 'react';
import { Check, ArrowLeft, ArrowRight, Loader2, Upload, X, HelpCircle, Terminal, Palette, Music, Globe, Dumbbell, ChefHat, Briefcase, Camera, PenTool } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '../../lib/api';

const STRENGTH_LABELS = ['Weak', 'Fair', 'Strong', 'Very Strong'];
const STRENGTH_COLORS = ['bg-danger', 'bg-warning', 'bg-primary-light', 'bg-success'];

export const RegisterWizard: React.FC = () => {
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // STEP 1 FIELDS
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);

  // STEP 2 & 3 FIELDS (SKILLS)
  const [availableSkills, setAvailableSkills] = useState<any[]>([]);
  const [offeredSkills, setOfferedSkills] = useState<{ skillId: string; name: string; category: string; level: string }[]>([]);
  const [wantedSkills, setWantedSkills] = useState<{ skillId: string; name: string; category: string; level: string }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkillLevel, setSelectedSkillLevel] = useState('BEGINNER');

  // STEP 4 FIELDS (PROFILE SETUP)
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // Load global skills directory
  useEffect(() => {
    const fetchGlobalSkills = async () => {
      try {
        const response = await api.get('/skills');
        setAvailableSkills(response.data.data.raw || []);
      } catch (err) {
        console.error('Failed to load global skills catalog');
      }
    };
    fetchGlobalSkills();
  }, []);

  // Password strength calculation
  useEffect(() => {
    let score = 0;
    if (!password) {
      setPasswordStrength(0);
      return;
    }
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    setPasswordStrength(Math.min(score, 3));
  }, [password]);

  // Username availability check
  useEffect(() => {
    if (username.length < 3) {
      setUsernameAvailable(null);
      return;
    }
    const checkUser = setTimeout(async () => {
      setUsernameChecking(true);
      try {
        const response = await api.get(`/users/search?q=${username}`);
        const list = response.data.data || [];
        const isTaken = list.some((u: any) => u.username.toLowerCase() === username.toLowerCase());
        setUsernameAvailable(!isTaken);
      } catch (e) {
        setUsernameAvailable(true);
      } finally {
        setUsernameChecking(false);
      }
    }, 500);

    return () => clearTimeout(checkUser);
  }, [username]);

  // File uploading handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  // Step 1 Validation
  const validateStep1 = () => {
    if (!fullName || !username || !email || !password || !confirmPassword) {
      toast.error('Please fill in all credentials fields.');
      return false;
    }
    if (username.length < 3) {
      toast.error('Username must be at least 3 characters.');
      return false;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long.');
      return false;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return false;
    }
    if (!usernameAvailable) {
      toast.error('Username is already taken.');
      return false;
    }
    if (!agreeTerms) {
      toast.error('You must agree to the terms and conditions.');
      return false;
    }
    return true;
  };

  // Step 2 & 3 Validation
  const validateStep2 = () => {
    if (offeredSkills.length === 0) {
      toast.error('Please select at least 1 skill you can teach.');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (wantedSkills.length === 0) {
      toast.error('Please select at least 1 skill you want to learn.');
      return false;
    }
    return true;
  };

  // Proceed actions
  const nextStep = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && !validateStep3()) return;
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(Math.max(1, step - 1));
  };

  // Complete Signup wizard
  const handleCompleteSetup = async () => {
    setLoading(true);
    try {
      // 1. Submit Registration Core
      const response = await api.post('/auth/register', {
        fullName,
        username,
        email,
        password,
      });

      const user = response.data.data;
      const userId = user.id;

      // Log in temporarily or proceed to verify screen
      toast.success('Registration core successful! Assigning skill preferences...');

      // Authenticate behind the scenes to add skills
      const loginRes = await api.post('/auth/login', { email, password });
      const { accessToken } = loginRes.data.data;

      // Mount authorization header manually for initial setup requests
      const authHeader = { headers: { Authorization: `Bearer ${accessToken}` } };

      // 2. Add Offered Skills
      for (const skill of offeredSkills) {
        await api.post('/skills/me/offered', { skillId: skill.skillId, level: skill.level }, authHeader);
      }

      // 3. Add Wanted Skills
      for (const skill of wantedSkills) {
        await api.post('/skills/me/wanted', { skillId: skill.skillId, level: skill.level }, authHeader);
      }

      // 4. Update Profile Bio & Location
      if (bio || location) {
        await api.put('/users/me', { fullName, bio, location }, authHeader);
      }

      // 5. Upload Profile Photo if exists
      if (avatarFile) {
        const formData = new FormData();
        formData.append('avatar', avatarFile);
        await api.post('/users/me/avatar', formData, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'multipart/form-data',
          },
        });
      }

      toast.success('SkillBridge signup completed successfully! Checking verification...');
      router.push('/login?registered=true');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Setup failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Category Icon helper
  const getCategoryIcon = (category: string) => {
    const map: any = { TECH: Terminal, DESIGN: Palette, MUSIC: Music, LANGUAGE: Globe, FITNESS: Dumbbell, COOKING: ChefHat, BUSINESS: Briefcase, PHOTOGRAPHY: Camera, WRITING: PenTool };
    const Icon = map[category] || HelpCircle;
    return <Icon className="w-3.5 h-3.5" />;
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Progress header */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center text-xs font-bold text-text-secondary uppercase tracking-wider">
          <span>Step {step} of 4</span>
          <span>
            {step === 1 && 'Basic Information'}
            {step === 2 && 'Skills I Teach'}
            {step === 3 && 'Skills I Want'}
            {step === 4 && 'Complete Profile'}
          </span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
            style={{ width: `${step * 25}%` }}
          />
        </div>
      </div>

      {/* STEP 1: BASIC INFORMATION */}
      {step === 1 && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-secondary">Full Name</label>
            <input
              type="text"
              placeholder="Priya Sharma"
              className="input-field"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-text-secondary">Username</label>
              {usernameChecking && <Loader2 className="w-3 h-3 animate-spin text-primary" />}
              {!usernameChecking && usernameAvailable === true && (
                <span className="text-[10px] text-success font-bold">● Available</span>
              )}
              {!usernameChecking && usernameAvailable === false && (
                <span className="text-[10px] text-danger font-bold">● Taken</span>
              )}
            </div>
            <input
              type="text"
              placeholder="priyadesigns"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-secondary">Email Address</label>
            <input
              type="email"
              placeholder="priya@example.com"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-secondary">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {/* Strength meter */}
            {password && (
              <div className="flex flex-col gap-1.5 mt-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold text-text-secondary">
                  <span>Strength: {STRENGTH_LABELS[passwordStrength]}</span>
                  <span>Min 8 characters</span>
                </div>
                <div className="grid grid-cols-4 gap-1 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-full rounded-full transition-colors duration-300 ${
                        idx <= passwordStrength ? STRENGTH_COLORS[passwordStrength] : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-secondary">Confirm Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="input-field"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              id="agreeTerms"
              className="w-4 h-4 border border-slate-200 rounded text-primary focus:ring-primary/20 accent-primary"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
            />
            <label htmlFor="agreeTerms" className="text-xs text-text-secondary font-medium select-none cursor-pointer">
              I agree to the Terms of Service & Privacy Policy.
            </label>
          </div>
        </div>
      )}

      {/* STEP 2 & 3: SKILL SELECTION CHIPS */}
      {(step === 2 || step === 3) && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl">
            <h4 className="text-sm font-bold text-text-primary mb-1">
              {step === 2 ? 'What expertise can you offer?' : 'What do you want to learn?'}
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              {step === 2
                ? 'Select the skills you want to teach others. You will earn credits for conducting sessions.'
                : 'Select the skills you want to acquire. It costs credits to learn from a mentor.'}
            </p>
          </div>

          {/* Skill search */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-secondary">Search Skill Directories</label>
            <input
              type="text"
              placeholder="Search Python, Figma, Spanish..."
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Level selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary">Expertise Level</label>
            <div className="grid grid-cols-3 gap-2">
              {['BEGINNER', 'INTERMEDIATE', 'EXPERT'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedSkillLevel(lvl)}
                  className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all duration-200 ${
                    selectedSkillLevel === lvl
                      ? 'bg-primary border-primary text-white shadow-sm shadow-primary/20'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Grouped suggestions based on search */}
          <div className="flex flex-col gap-2 mt-1">
            <span className="text-xs font-semibold text-text-secondary">Available Skill Tags</span>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1 bg-white border border-slate-100 rounded-xl">
              {availableSkills
                .filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((skill) => {
                  const targetList = step === 2 ? offeredSkills : wantedSkills;
                  const isSelected = targetList.some((s) => s.skillId === skill.id);

                  const handleSkillToggle = () => {
                    if (isSelected) {
                      if (step === 2) {
                        setOfferedSkills(offeredSkills.filter((s) => s.skillId !== skill.id));
                      } else {
                        setWantedSkills(wantedSkills.filter((s) => s.skillId !== skill.id));
                      }
                    } else {
                      // Prevent duplicate checks between offered and wanted
                      if (step === 3 && offeredSkills.some((s) => s.skillId === skill.id)) {
                        toast.error('You cannot choose a skill in wanted list if you are already teaching it!');
                        return;
                      }

                      const newSkill = {
                        skillId: skill.id,
                        name: skill.name,
                        category: skill.category,
                        level: selectedSkillLevel,
                      };

                      if (step === 2) {
                        setOfferedSkills([...offeredSkills, newSkill]);
                      } else {
                        setWantedSkills([...wantedSkills, newSkill]);
                      }
                    }
                  };

                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={handleSkillToggle}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        isSelected
                          ? 'bg-primary text-white border-primary shadow-sm'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {getCategoryIcon(skill.category)}
                      <span>{skill.name}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Current selected chips list */}
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 mt-1">
            <span className="text-xs font-semibold text-text-secondary">
              Selected Skills ({step === 2 ? offeredSkills.length : wantedSkills.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {(step === 2 ? offeredSkills : wantedSkills).map((s) => (
                <span
                  key={s.skillId}
                  className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-xs font-bold bg-slate-900 text-white shadow-sm"
                >
                  <span>{s.name}</span>
                  <span className="text-[9px] bg-white/20 px-1.5 py-0.5 rounded uppercase font-extrabold tracking-wider">
                    {s.level.substring(0, 3)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 2) {
                        setOfferedSkills(offeredSkills.filter((sk) => sk.skillId !== s.skillId));
                      } else {
                        setWantedSkills(wantedSkills.filter((sk) => sk.skillId !== s.skillId));
                      }
                    }}
                    className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors ml-1 text-slate-300"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {(step === 2 ? offeredSkills : wantedSkills).length === 0 && (
                <span className="text-xs text-text-muted italic">No skill tags selected yet. Min 1 required.</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: PROFILE SETUP & UPLOADS */}
      {step === 4 && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl text-center">
            <h4 className="text-sm font-bold text-text-primary mb-1">Let's finish your profile!</h4>
            <p className="text-xs text-text-secondary">Upload an avatar photo and introduce yourself briefly.</p>
          </div>

          {/* Avatar Photo Drag & Drop */}
          <div className="flex flex-col items-center justify-center gap-3 mt-1">
            <label className="text-xs font-semibold text-text-secondary align-self-start">Profile Photo</label>
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className="w-full h-36 border-2 border-dashed border-slate-200 hover:border-primary/50 transition-colors rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer bg-slate-50 relative group overflow-hidden"
            >
              {avatarPreview ? (
                <>
                  <img src={avatarPreview} alt="Preview" className="w-24 h-24 rounded-full object-cover shadow border border-white" />
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarFile(null);
                      setAvatarPreview(null);
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white transition-all shadow"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400 group-hover:scale-105 transition-transform">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-xs font-semibold text-text-primary">Drag & drop photo here</span>
                    <span className="text-[10px] text-text-muted">or click to browse local files</span>
                  </div>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
                disabled={!!avatarPreview}
              />
            </div>
          </div>

          {/* Bio Textarea */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-xs font-semibold text-text-secondary">
              <span>Short Bio</span>
              <span className="text-[10px] font-bold text-text-muted">{bio.length}/200</span>
            </div>
            <textarea
              placeholder="I am a graphics designer who wants to learn python coding..."
              rows={3}
              maxLength={200}
              className="input-field py-2"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          {/* Location field */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-text-secondary">Location (Optional)</label>
            <input
              type="text"
              placeholder="Mumbai, India or remote"
              className="input-field"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* NAVIGATION BAR ACTIONS */}
      <div className="flex justify-between items-center mt-4 border-t border-slate-100 pt-4">
        {step > 1 ? (
          <button
            type="button"
            onClick={prevStep}
            disabled={loading}
            className="btn-outline px-5 py-2.5 text-xs flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={nextStep}
            className="btn-primary px-5 py-2.5 text-xs flex items-center gap-1.5"
          >
            <span>Next Step</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={handleCompleteSetup}
            className="btn-primary px-6 py-2.5 text-xs"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Completing Setup...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Complete Setup</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default RegisterWizard;
