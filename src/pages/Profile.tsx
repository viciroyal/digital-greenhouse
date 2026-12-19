import ContinueGardenButton from '@/components/crop-oracle/ContinueGardenButton';
import PageHeader from '@/components/layout/PageHeader';
import TaskDialog from '@/components/layout/TaskDialog';
import { useSceneTask } from '@/components/layout/useSceneTask';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useUser, useAuth } from '@clerk/clerk-react';
import { ArrowLeft, User, Mail, Calendar, Loader2, LogOut, Check, FlaskConical, Sprout, Users, MapPin, Clock, Ruler, DollarSign, TrendingUp, Sun, Globe } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAdminRole } from '@/hooks/useAdminRole';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';


const Profile = () => {
  const navigate = useNavigate();
  const [profileTask, setProfileTask] = useSceneTask(['account', 'admin']);
  const { toast } = useToast();
  const { user: clerkUser } = useUser();
  const { signOut } = useAuth();
  const { isAdmin } = useAdminRole();
  const [isLoading, setIsLoading] = useState(true);
  const [isPopulating, setIsPopulating] = useState(false);
  const [populateStatus, setPopulateStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [createdAt, setCreatedAt] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [originalName, setOriginalName] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      if (!clerkUser) {
        navigate('/auth');
        return;
      }

      // Get email from Clerk
      setEmail(clerkUser.primaryEmailAddress?.emailAddress || '');
      setCreatedAt(clerkUser.createdAt?.toISOString() || '');
      setAvatarUrl(clerkUser.imageUrl || null);

      // Get profile data from Supabase
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, avatar_url')
        .eq('user_id', clerkUser.id)
        .maybeSingle();

      if (profile) {
        setDisplayName(profile.display_name || '');
        setOriginalName(profile.display_name || '');
        if (profile.avatar_url) {
          setAvatarUrl(profile.avatar_url);
        }
      } else {
        // If no profile exists, use Clerk's full name
        setDisplayName(clerkUser.fullName || clerkUser.firstName || '');
        setOriginalName(clerkUser.fullName || clerkUser.firstName || '');
      }

      setIsLoading(false);
    };

    loadProfile();
  }, [clerkUser, navigate]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (!clerkUser) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('profiles')
        .update({ display_name: displayName })
        .eq('user_id', clerkUser.id);

      if (error) throw error;

      setOriginalName(displayName);
      setHasChanges(false);
      toast({ title: 'Profile updated', description: 'Your display name has been saved.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      toast({ title: 'Signed out', description: 'Until next time, Pharmer.' });
      navigate('/');
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      setIsLoggingOut(false);
    }
  };

  const handleNameChange = (value: string) => {
    setDisplayName(value);
    setHasChanges(value !== originalName);
  };

  const handlePopulateCropData = async (field: 'scientific_name' | 'growth_habit', label: string) => {
    setIsPopulating(true);
    setPopulateStatus(`Starting ${label}...`);
    try {
      const { getToken } = useAuth();
      const token = await getToken?.();
      if (!token) throw new Error('Not authenticated');

      let remaining = 1;
      let totalUpdated = 0;
      while (remaining > 0) {
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/populate-crop-data`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            },
            body: JSON.stringify({ field }),
          }
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed');
        totalUpdated += data.updated || 0;
        remaining = data.remaining || 0;
        setPopulateStatus(`${label}: ${totalUpdated} updated, ${remaining} remaining...`);
        if (remaining === 0) break;
      }
      setPopulateStatus(`Done! ${totalUpdated} ${label} updated.`);
      toast({ title: `${label} populated`, description: `${totalUpdated} crops updated.` });
    } catch (error: any) {
      setPopulateStatus(null);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsPopulating(false);
    }
  };

  const handlePopulateCompanions = async () => {
    setIsPopulating(true);
    setPopulateStatus('Starting Companion Crops...');
    try {
      const { getToken } = useAuth();
      const token = await getToken?.();
      if (!token) throw new Error('Not authenticated');

      let remaining = 1;
      let totalUpdated = 0;
      while (remaining > 0) {
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/populate-companions`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            },
          }
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed');
        totalUpdated += data.updated || 0;
        remaining = data.remaining || 0;
        setPopulateStatus(`Companions: ${totalUpdated} updated, ${remaining} remaining...`);
        if (remaining === 0) break;
        await new Promise(r => setTimeout(r, 1500));
      }
      setPopulateStatus(`Done! ${totalUpdated} companion entries updated.`);
      toast({ title: 'Companion crops populated', description: `${totalUpdated} crops updated.` });
    } catch (error: any) {
      setPopulateStatus(null);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsPopulating(false);
    }
  };

  const handlePopulateHardiness = async () => {
    setIsPopulating(true);
    setPopulateStatus('Starting Hardiness Zones...');
    try {
      const { getToken } = useAuth();
      const token = await getToken?.();
      if (!token) throw new Error('Not authenticated');

      let remaining = 1;
      let totalUpdated = 0;
      while (remaining > 0) {
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/populate-hardiness`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            },
          }
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed');
        totalUpdated += data.updated || 0;
        remaining = data.remaining || 0;
        setPopulateStatus(`Hardiness: ${totalUpdated} updated, ${remaining} remaining...`);
        if (remaining === 0) break;
        await new Promise(r => setTimeout(r, 1500));
      }
      setPopulateStatus(`Done! ${totalUpdated} hardiness zones updated.`);
      toast({ title: 'Hardiness zones populated', description: `${totalUpdated} crops updated.` });
    } catch (error: any) {
      setPopulateStatus(null);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsPopulating(false);
    }
  };

  const handlePopulateHarvestDays = async () => {
    setIsPopulating(true);
    setPopulateStatus('Starting Harvest Days...');
    try {
      const { getToken } = useAuth();
      const token = await getToken?.();
      if (!token) throw new Error('Not authenticated');

      let remaining = 1;
      let totalUpdated = 0;
      while (remaining > 0) {
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/populate-harvest-days`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            },
          }
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed');
        totalUpdated += data.updated || 0;
        remaining = data.remaining || 0;
        setPopulateStatus(`Harvest Days: ${totalUpdated} updated, ${remaining} remaining...`);
        if (remaining === 0) break;
        await new Promise(r => setTimeout(r, 1500));
      }
      setPopulateStatus(`Done! ${totalUpdated} harvest days updated.`);
      toast({ title: 'Harvest days populated', description: `${totalUpdated} crops updated.` });
    } catch (error: any) {
      setPopulateStatus(null);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsPopulating(false);
    }
  };

  const handlePopulateSpacing = async () => {
    setIsPopulating(true);
    setPopulateStatus('Starting Spacing...');
    try {
      const { getToken } = useAuth();
      const token = await getToken?.();
      if (!token) throw new Error('Not authenticated');

      let remaining = 1;
      let totalUpdated = 0;
      while (remaining > 0) {
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/populate-spacing`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            },
          }
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed');
        totalUpdated += data.updated || 0;
        remaining = data.remaining || 0;
        setPopulateStatus(`Spacing: ${totalUpdated} updated, ${remaining} remaining...`);
        if (remaining === 0) break;
        await new Promise(r => setTimeout(r, 1500));
      }
      setPopulateStatus(`Done! ${totalUpdated} spacing values updated.`);
      toast({ title: 'Spacing populated', description: `${totalUpdated} crops updated.` });
    } catch (error: any) {
      setPopulateStatus(null);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsPopulating(false);
    }
  };

  const handlePopulateSeedCost = async () => {
    setIsPopulating(true);
    setPopulateStatus('Starting Seed Cost...');
    try {
      const { getToken } = useAuth();
      const token = await getToken?.();
      if (!token) throw new Error('Not authenticated');
      let remaining = 1;
      let totalUpdated = 0;
      while (remaining > 0) {
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/populate-seed-cost`,
          { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } }
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed');
        totalUpdated += data.updated || 0;
        remaining = data.remaining || 0;
        setPopulateStatus(`Seed Cost: ${totalUpdated} updated, ${remaining} remaining...`);
        if (remaining === 0) break;
        await new Promise(r => setTimeout(r, 1500));
      }
      setPopulateStatus(`Done! ${totalUpdated} seed costs updated.`);
      toast({ title: 'Seed costs populated', description: `${totalUpdated} crops updated.` });
    } catch (error: any) {
      setPopulateStatus(null);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsPopulating(false);
    }
  };

  const handlePopulateYield = async () => {
    setIsPopulating(true);
    setPopulateStatus('Starting Yield...');
    try {
      const { getToken } = useAuth();
      const token = await getToken?.();
      if (!token) throw new Error('Not authenticated');
      let remaining = 1;
      let totalUpdated = 0;
      while (remaining > 0) {
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/populate-yield`,
          { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } }
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed');
        totalUpdated += data.updated || 0;
        remaining = data.remaining || 0;
        setPopulateStatus(`Yield: ${totalUpdated} updated, ${remaining} remaining...`);
        if (remaining === 0) break;
        await new Promise(r => setTimeout(r, 1500));
      }
      setPopulateStatus(`Done! ${totalUpdated} yield values updated.`);
      toast({ title: 'Yield data populated', description: `${totalUpdated} crops updated.` });
    } catch (error: any) {
      setPopulateStatus(null);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsPopulating(false);
    }
  };

  const handlePopulateSeasons = async () => {
    setIsPopulating(true);
    setPopulateStatus('Starting Season Expansion...');
    try {
      const { getToken } = useAuth();
      const token = await getToken?.();
      if (!token) throw new Error('Not authenticated');
      let remaining = 1;
      let totalUpdated = 0;
      while (remaining > 0) {
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/populate-seasons`,
          { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } }
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed');
        totalUpdated += data.updated || 0;
        remaining = data.remaining || 0;
        setPopulateStatus(`Seasons: ${totalUpdated} expanded, ${remaining} remaining...`);
        if (remaining === 0) break;
        await new Promise(r => setTimeout(r, 1500));
      }
      setPopulateStatus(`Done! ${totalUpdated} crop seasons expanded.`);
      toast({ title: 'Seasons expanded', description: `${totalUpdated} crops updated with additional planting seasons.` });
    } catch (error: any) {
      setPopulateStatus(null);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsPopulating(false);
    }
  };

  const handlePopulateTropicalCrops = async () => {
    setIsPopulating(true);
    setPopulateStatus('Starting Tropical Crops Generation...');
    try {
      const { getToken } = useAuth();
      const token = await getToken?.();
      if (!token) throw new Error('Not authenticated');
      let totalInserted = 0;
      // Run 8 batches to get ~200+ crops
      for (let batch = 1; batch <= 8; batch++) {
        setPopulateStatus(`Tropical Crops: Batch ${batch}/8 — ${totalInserted} inserted so far...`);
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/populate-tropical-crops`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            },
            body: JSON.stringify({ batch }),
          }
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed');
        totalInserted += data.inserted || 0;
        setPopulateStatus(`Tropical Crops: Batch ${batch}/8 done — ${totalInserted} inserted, total registry: ${data.total_crops}`);
        // Delay between batches
        if (batch < 8) await new Promise(r => setTimeout(r, 2000));
      }
      setPopulateStatus(`Done! ${totalInserted} tropical/indigenous crops added.`);
      toast({ title: 'Tropical crops generated', description: `${totalInserted} new crops added to the registry.` });
    } catch (error: any) {
      setPopulateStatus(null);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsPopulating(false);
    }
  };

  const inputStyle = {
    background: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    color: 'hsl(var(--foreground))',
  };

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(var(--background))' }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'hsl(var(--muted-foreground))' }} />
      </main>
    );
  }

  return (
    <>
    <PageHeader title="Profile" onBack={() => navigate(-1)} />
    <main className="min-h-[calc(100dvh-4rem)] relative overflow-hidden flex items-center justify-center p-4">
      {/* Background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, hsl(var(--card)) 0%, hsl(var(--card)) 50%, hsl(var(--card)) 100%)',
        }}
      />

      {/* Stars */}
      <div className="fixed top-0 left-0 right-0 h-1/2 pointer-events-none overflow-hidden">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${1 + Math.random() * 2}px`,
              height: `${1 + Math.random() * 2}px`,
              background: 'hsl(var(--card))',
            }}
            animate={{ opacity: [0.2, 0.8, 0.2] }}
            transition={{ duration: 1.5 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 3 }}
          />
        ))}
      </div>

      {/* Profile Card */}
      <motion.div
        className="relative w-full max-w-md z-10"
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div
          className="absolute -inset-1 rounded-2xl pointer-events-none"
          style={{
            background: 'linear-gradient(135deg, hsl(var(--secondary)), transparent, hsl(var(--secondary) / 0.2))',
          }}
        />

        <div
          className="relative rounded-2xl p-8"
          style={{
            background: 'hsl(var(--card))',
            backdropFilter: 'none',
            border: '1px solid hsl(var(--border))',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            {/* Avatar */}
            <div className="mx-auto mb-4 w-20 h-20 rounded-full flex items-center justify-center overflow-hidden"
              style={{
                background: 'hsl(var(--secondary) / 0.15)',
                border: '2px solid hsl(var(--primary) / 0.45)',
              }}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10" style={{ color: 'hsl(var(--muted-foreground))' }} />
              )}
            </div>

            <h1
              className="text-3xl mb-2 tracking-[0.1em]"
              style={{
                fontFamily: "'Staatliches', sans-serif",
                color: 'hsl(var(--muted-foreground))',
                textShadow: '0 0 30px hsl(var(--foreground) / 0.06)',
              }}
            >
              PHARMER PROFILE
            </h1>
            <p className="text-sm font-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
              Your identity in the garden
            </p>
          </div>

          <p className="text-center text-base text-foreground mb-4">{displayName || 'Garden friend'}</p>
          <div className="grid gap-3">
            <ContinueGardenButton />
            <button className="scene-button" onClick={() => setProfileTask('account')}>Account details</button>
            {isAdmin && <button className="scene-button" onClick={() => setProfileTask('admin')}>Admin tools</button>}
          </div>
          <TaskDialog open={!!profileTask} title={profileTask === 'admin' ? 'Admin tools' : 'Account details'} onClose={() => setProfileTask(null)}>
          <div hidden={profileTask !== 'account'}>
          {/* Form */}
          <div className="space-y-5">
            {/* Display Name */}
            <div>
              <Label htmlFor="displayName" className="font-body text-xs tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>
                PHARMER NAME
              </Label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
                <Input
                  id="displayName"
                  type="text"
                  placeholder="Your title in the garden"
                  value={displayName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="pl-10 font-body"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Email (read-only) */}
            <div>
              <Label className="font-body text-xs tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>
                EMAIL
              </Label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
                <Input
                  type="email"
                  value={email}
                  readOnly
                  className="pl-10 font-body cursor-not-allowed opacity-70"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Member Since */}
            <div>
              <Label className="font-body text-xs tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>
                INITIATED
              </Label>
              <div className="relative mt-1">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
                <Input
                  type="text"
                  value={createdAt ? new Date(createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
                  readOnly
                  className="pl-10 font-body cursor-not-allowed opacity-70"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Save Button */}
            <Button
              onClick={handleSave}
              className="w-full py-6 font-body tracking-wider"
              style={{
                background: hasChanges
                  ? 'linear-gradient(135deg, hsl(var(--secondary)), hsl(var(--secondary)))'
                  : 'hsl(var(--card))',
                border: hasChanges ? '1px solid hsl(var(--primary) / 0.45)' : '1px solid hsl(var(--border))',
                color: hasChanges ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                boxShadow: hasChanges ? '0 0 30px hsl(var(--foreground) / 0.06)' : 'none',
              }}
              disabled={!hasChanges || isSaving}
            >
              {isSaving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <span className="flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  SAVE CHANGES
                </span>
              )}
            </Button>

            {/* Divider */}
            <div className="flex items-center gap-4 pt-2">
              <div className="flex-1 h-px" style={{ background: 'hsl(var(--card))' }} />
            </div>

            {/* Logout */}
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full py-5 font-body tracking-wider"
              style={{
                background: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                color: 'hsl(var(--destructive))',
              }}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <span className="flex items-center gap-2">
                  <LogOut className="w-4 h-4" />
                  SIGN OUT
                </span>
              )}
            </Button>

          </div></div><div hidden={profileTask !== 'admin'}>
            {/* Admin Tools */}
            {isAdmin && (
              <>
                <div className="flex items-center gap-4 pt-2">
                  <div className="flex-1 h-px" style={{ background: 'hsl(var(--card))' }} />
                  <span className="text-sm font-body tracking-widest" style={{ color: 'hsl(var(--muted-foreground))' }}>ADMIN</span>
                  <div className="flex-1 h-px" style={{ background: 'hsl(var(--card))' }} />
                </div>
                <Button
                  onClick={() => handlePopulateCropData('scientific_name', 'Scientific Names')}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Scientific') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <FlaskConical className="w-4 h-4" />
                      POPULATE SCIENTIFIC NAMES
                    </span>
                  )}
                </Button>
                <Button
                  onClick={() => handlePopulateCropData('growth_habit', 'Growth Habits')}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--muted-foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Growth') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Sprout className="w-4 h-4" />
                      POPULATE GROWTH HABITS
                    </span>
                  )}
                </Button>
                <Button
                  onClick={handlePopulateCompanions}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Companion') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      POPULATE COMPANION CROPS
                    </span>
                  )}
                </Button>
                <Button
                  onClick={handlePopulateHardiness}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--muted-foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Hardiness') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      POPULATE HARDINESS ZONES
                    </span>
                  )}
                </Button>
                <Button
                  onClick={handlePopulateHarvestDays}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--muted-foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Harvest') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      POPULATE HARVEST DAYS
                    </span>
                  )}
                </Button>
                <Button
                  onClick={handlePopulateSpacing}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--muted-foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Spacing') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Ruler className="w-4 h-4" />
                      POPULATE SPACING
                    </span>
                  )}
                </Button>
                <Button
                  onClick={handlePopulateSeedCost}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--muted-foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Seed Cost') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      POPULATE SEED COST
                    </span>
                  )}
                </Button>
                <Button
                  onClick={handlePopulateYield}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--muted-foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Yield') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      POPULATE YIELD
                    </span>
                  )}
                </Button>
                <Button
                  onClick={handlePopulateSeasons}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--muted-foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Season') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Sun className="w-4 h-4" />
                      EXPAND SEASONS
                    </span>
                  )}
                </Button>
                <Button
                  onClick={handlePopulateTropicalCrops}
                  variant="outline"
                  className="w-full py-5 font-body tracking-wider"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--muted-foreground))',
                  }}
                  disabled={isPopulating}
                >
                  {isPopulating && populateStatus?.includes('Tropical') ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {populateStatus}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      ADD 200+ TROPICAL CROPS
                    </span>
                  )}
                </Button>
                {populateStatus && !isPopulating && (
                  <p className="text-sm font-body text-center" style={{ color: 'hsl(var(--muted-foreground))' }}>
                    ✓ {populateStatus}
                  </p>
                )}
              </>
            )}
          </div>
          </TaskDialog>
        </div>
      </motion.div>
    </main>
    </>
  );
};

export default Profile;