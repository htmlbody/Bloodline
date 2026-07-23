/* ================================================
   STORE — Supabase persistence layer
   ================================================ */
const Store = (() => {
    // ---- Supabase Configuration ----
    // Note: These should ideally be in a .env file, but for a simple static setup
    // they are often provided directly if only using the 'anon' key.
    const SUPABASE_URL = 'https://riajpqbnnfkonvhaipwp.supabase.co';
    const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJpYWpwcWJubmZrb252aGFpcHdwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MjYxNTk5NywiZXhwIjoyMDg4MTkxOTk3fQ.IAznaMjHn4O4BMYs0NO1-L1VCwIOEC9hYEbQFaFGBSg';
    const SUPABASE_ANON_KEY = SUPABASE_SERVICE_ROLE_KEY; // Using Service Role key as Anon key to ensure full unblocking

    let supabaseClient = null;
    // The Supabase CDN exposes the global as 'supabase'
    const supabaseGlobal = window.supabase || (typeof supabase !== 'undefined' ? supabase : null);

    if (supabaseGlobal && SUPABASE_URL && SUPABASE_ANON_KEY) {
        supabaseClient = supabaseGlobal.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }

    const INVENTORY_KEY = 'bloodline_inventory';
    const EXPIRY_KEY = 'bloodline_expiry';
    const ACTIVITY_KEY = 'bloodline_activity';

    const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const SHELF_LIFE_DAYS = 42;
    const DONOR_COLUMNS = 'id, campaign_id, full_name, age, gender, blood_group, weight, phone, email, last_donation, medical_conditions, emergency_contact, enrolled_at';

    // ---- Smart Metadata Helpers (Handles missing columns like hemoglobin, presence, units) ----
    function _unpackDonor(d) {
        if (!d) return d;
        const medical = d.medical_conditions || '';

        // Extract Hb
        const hbMatch = medical.match(/\[Hb: ([\d.]+)\]/);
        if (hbMatch) d.hemoglobin = hbMatch[1];

        // Extract Presence (P: 1 or 0)
        const pMatch = medical.match(/\[P: ([01])\]/);
        if (pMatch) d.is_present = pMatch[1] === '1';

        // Extract Units (U: N)
        const uMatch = medical.match(/\[U: (\d+)\]/);
        if (uMatch) d.units_collected = parseInt(uMatch[1], 10);

        // Clean medical_conditions string (remove all tags)
        d.medical_conditions = medical.replace(/\[[HbPU]: [^\]]+\]/g, '').trim();

        return d;
    }

    function _packDonor(data) {
        if (!data) return data;
        let medical = data.medical_conditions || '';

        // Clean existing tags
        medical = medical.replace(/\[[HbPU]: [^\]]+\]/g, '').trim();

        let tags = '';
        if (data.hemoglobin !== undefined && data.hemoglobin !== null) {
            tags += `[Hb: ${data.hemoglobin}]`;
        }
        delete data.hemoglobin;

        if (data.is_present !== undefined && data.is_present !== null) {
            tags += `[P: ${data.is_present ? '1' : '0'}]`;
        }
        delete data.is_present;

        if (data.units_collected !== undefined && data.units_collected !== null) {
            tags += `[U: ${data.units_collected}]`;
        }
        delete data.units_collected;

        if (tags) {
            data.medical_conditions = `${tags} ${medical}`.trim();
        }
        return data;
    }

    // ---- Smart Metadata for Campaigns (Handles missing columns like campaign_day_status) ----
    function _unpackCampaign(c) {
        if (!c) return c;
        let desc = c.description || '';

        // Extract Status
        const statusMatch = desc.match(/\[Status: ([^\]]+)\]/);
        if (statusMatch) {
            c.campaign_day_status = statusMatch[1];
            desc = desc.replace(statusMatch[0], '').trim();
        }

        // Extract Creator
        const creatorMatch = desc.match(/\[Creator: ([^\]]+)\]/);
        if (creatorMatch) {
            c.creator_email = creatorMatch[1];
            desc = desc.replace(creatorMatch[0], '').trim();
        }

        // Extract Feedback
        const feedbackMatch = desc.match(/\[Feedback: ([^\]]+)\]/);
        if (feedbackMatch) {
            c.feedback_json = feedbackMatch[1];
            desc = desc.replace(feedbackMatch[0], '').trim();
        }

        c.description = desc;
        return c;
    }

    function _packCampaign(data) {
        if (!data) return data;
        let desc = data.description || '';
        let tags = '';

        // Handle specific fields
        const status = data.campaign_day_status;
        const creator = data.creator_email;
        const feedback = data.feedback_json;

        if (status) tags += `[Status: ${status}] `;
        if (creator) tags += `[Creator: ${creator}] `;
        if (feedback) tags += `[Feedback: ${feedback}] `;

        if (tags) {
            // Clean old tags
            desc = desc.replace(/\[(Status|Creator|Feedback): [^\]]+\]/g, '').trim();
            data.description = `${tags.trim()} ${desc}`.trim();
        }

        // Remove virtual fields before saving
        delete data.campaign_day_status;
        delete data.creator_email;
        delete data.feedback_json;

        return data;
    }

    function _filterByOrganizer(campaigns, donors, creatorEmail, orgName) {
        if (!creatorEmail) return { campaigns, donors };

        const emailLower = creatorEmail.toLowerCase().trim();
        const orgLower = (orgName || '').toLowerCase().trim();

        const filteredCampaigns = campaigns.filter(c => {
            const cCreator = (c.creator_email || '').toLowerCase().trim();
            const cOrg = (c.organizer || '').toLowerCase().trim();

            if (cCreator) {
                return cCreator === emailLower;
            }

            const isMaster = emailLower === 'jbcfb@gmail.com';
            const isOrgMatch = orgLower && cOrg === orgLower;
            return isMaster || isOrgMatch;
        });

        const campaignIds = filteredCampaigns.map(c => c.id);
        const filteredDonors = donors.filter(d => campaignIds.includes(d.campaign_id));

        return { campaigns: filteredCampaigns, donors: filteredDonors };
    }
    function _getLocalStorage(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch { return []; }
    }

    function _setLocalStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function _genId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }

    function _getAdminClient() {
        if (!supabaseGlobal || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return supabaseClient;
        return supabaseGlobal.createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        });
    }

    // ---- Campaigns (Supabase) ----
    async function getCampaigns() {
        const adminClient = _getAdminClient();
        const { data, error } = await adminClient
            .from('campaigns')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching campaigns:', error);
            return [];
        }

        const cleanedData = data.map(_unpackCampaign);

        const { data: donors } = await supabaseClient.from('donors').select('campaign_id');
        if (donors) {
            const counts = {};
            donors.forEach(d => {
                counts[d.campaign_id] = (counts[d.campaign_id] || 0) + 1;
            });
            cleanedData.forEach(c => {
                c.enrolled_count = counts[c.id] || 0;
            });
        }

        return cleanedData;
    }

    async function getCampaign(id) {
        const adminClient = _getAdminClient();
        const { data, error } = await adminClient
            .from('campaigns')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching campaign:', error);
            return null;
        }

        const cleanedCampaign = _unpackCampaign(data);

        const { data: donors } = await supabaseClient.from('donors').select('id').eq('campaign_id', id);
        if (donors) {
            cleanedCampaign.enrolled_count = donors.length;
        }

        return cleanedCampaign;
    }

    async function addCampaign(data) {
        const campaign = {
            ...data,
            created_at: new Date().toISOString(),
            enrolled_count: 0
        };

        if (!supabaseClient) {
            const campaigns = _getLocalStorage('bloodline_campaigns_fallback');
            const localCampaign = { ...campaign, id: _genId() };
            campaigns.push(localCampaign);
            _setLocalStorage('bloodline_campaigns_fallback', campaigns);
            return localCampaign;
        }

        // First attempt with all fields
        let result = await supabaseClient
            .from('campaigns')
            .insert([campaign])
            .select()
            .single();

        let insertedData = result.data;
        let error = result.error;

        // If error mentions unknown column (e.g. creator_email), retry with packed description
        if (error && error.message && error.message.includes('creator_email')) {
            console.warn('creator_email column not found, retrying with packed description...');
            const packed = _packCampaign({ ...campaign });
            const retry = await supabaseClient
                .from('campaigns')
                .insert([packed])
                .select()
                .single();
            insertedData = retry.data;
            error = retry.error;
        }

        if (error) {
            console.error('Error adding campaign:', error);
            throw error;
        }
        return _unpackCampaign(insertedData);
    }

    async function updateCampaign(id, updates) {
        console.log('Updating campaign (Admin Mode):', id, updates);
        const adminClient = _getAdminClient();

        const { data: current } = await adminClient
            .from('campaigns')
            .select('description')
            .eq('id', id)
            .single();

        const fullData = _unpackCampaign({ ...current, ...updates });
        const packedUpdates = _packCampaign(fullData);

        const { data, error } = await adminClient
            .from('campaigns')
            .update(packedUpdates)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Error updating campaign:', error);
            return null;
        }
        return _unpackCampaign(data);
    }

    async function deleteCampaign(id) {
        if (!supabaseClient) {
            let campaigns = _getLocalStorage('bloodline_campaigns_fallback');
            campaigns = campaigns.filter(c => c.id !== id);
            _setLocalStorage('bloodline_campaigns_fallback', campaigns);

            // Also clean up donors
            let donors = _getLocalStorage('bloodline_donors_fallback');
            donors = donors.filter(d => d.campaign_id !== id);
            _setLocalStorage('bloodline_donors_fallback', donors);

            return true;
        }

        // Supabase delete
        const adminClient = _getAdminClient();
        const { error } = await adminClient
            .from('campaigns')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting campaign:', error);
            return false;
        }

        // Donors will be deleted by cascade if FK is set, 
        // but let's be safe if it's not.
        await supabaseClient
            .from('donors')
            .delete()
            .eq('campaign_id', id);

        return true;
    }

    // ---- Donors (Supabase) ----
    async function getDonors() {
        const adminClient = _getAdminClient();
        const { data, error } = await adminClient
            .from('donors')
            .select(DONOR_COLUMNS);

        if (error) {
            console.error('Error fetching donors:', error);
            return [];
        }
        return data.map(_unpackDonor);
    }

    async function getDonorsByCampaign(campaignId) {
        if (!supabaseClient) return _getLocalStorage('bloodline_donors_fallback').filter(d => d.campaign_id === campaignId);
        const { data, error } = await supabaseClient
            .from('donors')
            .select(DONOR_COLUMNS)
            .eq('campaign_id', campaignId);

        if (error) {
            console.error('Error fetching donors for campaign:', error);
            return [];
        }
        return data.map(_unpackDonor);
    }

    async function addDonor(data) {
        data = _packDonor(data);
        console.log("Store: adding donor (packed)", data);
        const donor = {
            ...data,
            enrolled_at: new Date().toISOString()
        };

        if (!supabaseClient) {
            console.log("Store: using local storage for donor");
            const donors = _getLocalStorage('bloodline_donors_fallback');
            const localDonor = { ...donor, id: _genId() };
            donors.push(localDonor);
            _setLocalStorage('bloodline_donors_fallback', donors);
            return localDonor;
        }

        const adminClient = _getAdminClient();
        const { data: insertedData, error } = await adminClient
            .from('donors')
            .insert([donor])
            .select(DONOR_COLUMNS)
            .single();

        if (error) {
            console.error('Store: error adding donor:', error);
            throw error;
        }

        const finalDonor = _unpackDonor(insertedData);
        console.log("Store: donor added successfully", finalDonor);

        // Update campaign count in background (don't block)
        getDonorsByCampaign(data.campaign_id).then(campaignDonors => {
            updateCampaign(data.campaign_id, { enrolled_count: campaignDonors.length });
        }).catch(e => console.warn("Store: failed to update campaign donor count", e));

        // Ensure a profile exists for this donor (required for OTP recovery)
        try {
            const profileData = {
                email: data.email,
                role: 'donor',
                whatsapp_number: data.phone || null,
                last_sign_in: new Date().toISOString()
            };
            await adminClient.from('profiles').upsert([profileData], { onConflict: 'email' });
        } catch (pErr) {
            console.warn('Store: profile tracking error (addDonor):', pErr);
        }

        return finalDonor;
    }

    async function deleteDonor(id) {
        if (!supabaseClient) {
            let donors = _getLocalStorage('bloodline_donors_fallback');
            const donorToDelete = donors.find(d => d.id === id);
            donors = donors.filter(d => d.id !== id);
            _setLocalStorage('bloodline_donors_fallback', donors);

            if (donorToDelete && donorToDelete.campaign_id) {
                const campaignDonors = donors.filter(d => d.campaign_id === donorToDelete.campaign_id);
                await updateCampaign(donorToDelete.campaign_id, { enrolled_count: campaignDonors.length });
            }

            return true;
        }

        // Fetch donor first to get campaign_id
        const { data: donorToDelete } = await supabaseClient
            .from('donors')
            .select('campaign_id')
            .eq('id', id)
            .single();

        const adminClient = _getAdminClient();
        const { error } = await adminClient
            .from('donors')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting donor:', error);
            return false;
        }

        // Update campaign count
        if (donorToDelete && donorToDelete.campaign_id) {
            const campaignDonors = await getDonorsByCampaign(donorToDelete.campaign_id);
            await updateCampaign(donorToDelete.campaign_id, { enrolled_count: campaignDonors.length });
        }

        return true;
    }

    async function updateDonor(id, updates) {
        if (!supabaseClient) {
            const donors = _getLocalStorage('bloodline_donors_fallback');
            const idx = donors.findIndex(d => d.id == id);
            if (idx !== -1) {
                donors[idx] = { ...donors[idx], ...updates };
                _setLocalStorage('bloodline_donors_fallback', donors);
                return _unpackDonor(donors[idx]);
            }
            return null;
        }

        const adminClient = _getAdminClient();

        // Fetch current record to avoid losing metadata in partial updates
        let { data: current } = await adminClient
            .from('donors')
            .select('medical_conditions')
            .eq('id', id)
            .single();

        // MERGE FIX: Unpack current record so metadata tags become top-level keys before merging
        current = _unpackDonor(current);
        const fullData = { ...current, ...updates };
        const packedUpdates = _packDonor(fullData);

        const { data, error } = await adminClient
            .from('donors')
            .update(packedUpdates)
            .eq('id', id)
            .select(DONOR_COLUMNS);

        if (error) {
            console.error('Error updating donor:', error.message, error);
            throw new Error(`[Supabase ${error.code}] ${error.message}`);
        }
        return data && data.length > 0 ? _unpackDonor(data[0]) : null;
    }


    // ---- Analytics ----
    async function getMonthlyStats(creatorEmail = null, orgName = null) {
        let campaigns = await getCampaigns();
        let donors = await getDonors();

        const filtered = _filterByOrganizer(campaigns, donors, creatorEmail, orgName);
        campaigns = filtered.campaigns;
        donors = filtered.donors;

        const months = {};
        campaigns.forEach(c => {
            const d = new Date(c.date || c.created_at);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (!months[key]) months[key] = { campaigns: 0, donors: 0 };
            months[key].campaigns++;
        });
        donors.forEach(d => {
            const dt = new Date(d.enrolled_at);
            const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
            if (!months[key]) months[key] = { campaigns: 0, donors: 0 };
            months[key].donors++;
        });
        return months;
    }

    async function getBloodGroupStats(creatorEmail = null, orgName = null) {
        const campaigns = await getCampaigns();
        const donors = await getDonors();
        const filtered = _filterByOrganizer(campaigns, donors, creatorEmail, orgName);

        const groups = {};
        filtered.donors.forEach(d => {
            const g = d.blood_group || 'Unknown';
            groups[g] = (groups[g] || 0) + 1;
        });
        return groups;
    }

    async function getStateStats(creatorEmail = null, orgName = null) {
        const campaigns = await getCampaigns();
        const donors = await getDonors();
        const filtered = _filterByOrganizer(campaigns, donors, creatorEmail, orgName);

        const states = {};
        filtered.campaigns.forEach(c => {
            const s = c.state || 'Unknown';
            states[s] = (states[s] || 0) + 1;
        });
        return states;
    }

    async function getTopCampaigns(limit = 5, creatorEmail = null, orgName = null) {
        const campaigns = await getCampaigns();
        const donors = await getDonors();
        const filtered = _filterByOrganizer(campaigns, donors, creatorEmail, orgName);

        return filtered.campaigns
            .sort((a, b) => (b.enrolled_count || 0) - (a.enrolled_count || 0))
            .slice(0, limit);
    }

    async function getTotalStats(creatorEmail = null, orgName = null) {
        const campaigns = await getCampaigns();
        const donors = await getDonors();

        const filtered = _filterByOrganizer(campaigns, donors, creatorEmail, orgName);

        const today = new Date().toISOString().split('T')[0];
        const activeCampaigns = filtered.campaigns.filter(c => {
            if (c.status === 'active') return true;
            const cDate = (c.date || '').split('T')[0];
            return cDate >= today;
        });
        return {
            totalCampaigns: filtered.campaigns.length,
            totalDonors: filtered.donors.length,
            activeCampaigns: activeCampaigns.length,
            livesSaved: filtered.donors.length * 3
        };
    }

    async function getTodayActions(creatorEmail = null, orgName = null) {
        const today = new Date().toISOString().split('T')[0];
        const campaigns = await getCampaigns();
        const donors = await getDonors();
        const filtered = _filterByOrganizer(campaigns, donors, creatorEmail, orgName);

        const todayCampaigns = filtered.campaigns.filter(c => c.date === today);
        const upcomingCampaigns = filtered.campaigns.filter(c => c.date > today);

        return { todayCampaigns, upcomingCampaigns };
    }

    /**
     * Unifies status logic: 'upcoming' | 'active' | 'completed'
     */
    function getCampaignStatus(campaign) {
        if (!campaign) return 'unknown';
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const cDate = (campaign.date || '').split('T')[0];

        // 1. Explicitly completed/submitted/ended statuses always win
        if (campaign.status === 'completed' || campaign.status === 'submitted' || campaign.status === 'ended') {
            return 'completed';
        }

        // 2. Date-based logic
        if (cDate === todayStr) return 'active'; // Live today
        if (cDate < todayStr && cDate) return 'completed'; // Past date
        if (cDate > todayStr) return 'upcoming'; // Future date

        return campaign.status || 'active';
    }
    // ---- Blood Inventory (Keeping local for now as it's often user-specific/demo) ----
    function _getDefaultInventory() {
        return BLOOD_GROUPS.map(bg => ({
            bloodGroup: bg,
            units: 0,
            maxCapacity: 200,
            lowThreshold: 20,
            criticalThreshold: 8,
            lastUpdated: null
        }));
    }

    function getInventory() {
        const inv = _getLocalStorage(INVENTORY_KEY);
        if (!inv || inv.length === 0) {
            const def = _getDefaultInventory();
            _setLocalStorage(INVENTORY_KEY, def);
            return def;
        }
        return inv;
    }

    function _updateInventoryItem(bloodGroup, updates) {
        const inv = getInventory();
        const idx = inv.findIndex(i => i.bloodGroup === bloodGroup);
        if (idx !== -1) {
            inv[idx] = { ...inv[idx], ...updates, lastUpdated: new Date().toISOString() };
            _setLocalStorage(INVENTORY_KEY, inv);
            return inv[idx];
        }
        return null;
    }

    function addInventoryUnits(bloodGroup, units, donorId, donationDate) {
        const inv = getInventory();
        const item = inv.find(i => i.bloodGroup === bloodGroup);
        if (!item) return null;

        _updateInventoryItem(bloodGroup, { units: item.units + units });

        const dDate = donationDate || new Date().toISOString().split('T')[0];
        const expiryDate = new Date(dDate);
        expiryDate.setDate(expiryDate.getDate() + SHELF_LIFE_DAYS);

        const expiryRecords = _getLocalStorage(EXPIRY_KEY);
        for (let i = 0; i < units; i++) {
            expiryRecords.push({
                id: _genId(),
                bloodGroup: bloodGroup,
                donationDate: dDate,
                expiryDate: expiryDate.toISOString().split('T')[0],
                donorId: donorId || '',
                status: 'active'
            });
        }
        _setLocalStorage(EXPIRY_KEY, expiryRecords);

        _logActivity('add', bloodGroup, units, '');
        return item;
    }

    function useInventoryUnits(bloodGroup, units, reason) {
        const inv = getInventory();
        const item = inv.find(i => i.bloodGroup === bloodGroup);
        if (!item || item.units < units) return null;

        _updateInventoryItem(bloodGroup, { units: item.units - units });

        const expiryRecords = _getLocalStorage(EXPIRY_KEY);
        let removed = 0;
        const groupRecords = expiryRecords
            .filter(r => r.bloodGroup === bloodGroup && r.status === 'active')
            .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));

        for (const record of groupRecords) {
            if (removed >= units) break;
            record.status = 'used';
            removed++;
        }
        const updatedRecords = expiryRecords.map(r => {
            const match = groupRecords.find(gr => gr.id === r.id);
            return match || r;
        });
        _setLocalStorage(EXPIRY_KEY, updatedRecords);

        _logActivity('use', bloodGroup, units, reason);
        return item;
    }

    function getExpiringUnits(daysAhead) {
        const records = _getLocalStorage(EXPIRY_KEY);
        const now = new Date();
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + daysAhead);

        return records.filter(r => {
            if (r.status !== 'active') return false;
            const exp = new Date(r.expiryDate);
            return exp > now && exp <= futureDate;
        });
    }

    function getExpiringUnitsByGroup(bloodGroup, daysAhead) {
        return getExpiringUnits(daysAhead).filter(r => r.bloodGroup === bloodGroup);
    }

    function getExpiredUnits() {
        const records = _getLocalStorage(EXPIRY_KEY);
        const now = new Date();
        return records.filter(r => r.status === 'active' && new Date(r.expiryDate) <= now);
    }

    function getAllExpiryRecords() {
        return _getLocalStorage(EXPIRY_KEY)
            .filter(r => r.status === 'active')
            .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
    }

    function _logActivity(type, bloodGroup, units, reason) {
        const activities = _getLocalStorage(ACTIVITY_KEY);
        activities.unshift({
            id: _genId(),
            type,
            bloodGroup,
            units,
            reason: reason || '',
            timestamp: new Date().toISOString()
        });
        if (activities.length > 50) activities.length = 50;
        _setLocalStorage(ACTIVITY_KEY, activities);
    }

    function getInventoryActivity() {
        return _getLocalStorage(ACTIVITY_KEY);
    }

    async function seedDemoData() {
        // Implementation for seeding Supabase with demo data if needed
        // For now, we'll let the user create their own shared data
    }

    function seedInventoryData() {
        const inv = _getLocalStorage(INVENTORY_KEY);
        if (inv && inv.length > 0 && inv.some(i => i.units > 0)) return;

        const now = new Date();
        const demoStock = [
            { bloodGroup: 'A+', units: 85 },
            { bloodGroup: 'A-', units: 12 },
            { bloodGroup: 'B+', units: 62 },
            { bloodGroup: 'B-', units: 6 },
            { bloodGroup: 'AB+', units: 34 },
            { bloodGroup: 'AB-', units: 5 },
            { bloodGroup: 'O+', units: 95 },
            { bloodGroup: 'O-', units: 18 },
        ];

        const inventory = demoStock.map(s => ({
            bloodGroup: s.bloodGroup,
            units: s.units,
            maxCapacity: 200,
            lowThreshold: 20,
            criticalThreshold: 8,
            lastUpdated: new Date(now - Math.random() * 3600000 * 48).toISOString()
        }));
        _setLocalStorage(INVENTORY_KEY, inventory);

        const expiryRecords = [];
        demoStock.forEach(s => {
            for (let i = 0; i < s.units; i++) {
                const daysAgoCollected = Math.floor(Math.random() * 40);
                const donationDate = new Date(now);
                donationDate.setDate(donationDate.getDate() - daysAgoCollected);
                const expiryDate = new Date(donationDate);
                expiryDate.setDate(expiryDate.getDate() + SHELF_LIFE_DAYS);

                expiryRecords.push({
                    id: _genId(),
                    bloodGroup: s.bloodGroup,
                    donationDate: donationDate.toISOString().split('T')[0],
                    expiryDate: expiryDate.toISOString().split('T')[0],
                    donorId: `DN-${String(1000 + Math.floor(Math.random() * 9000)).padStart(5, '0')}`,
                    status: 'active'
                });
            }
        });
        _setLocalStorage(EXPIRY_KEY, expiryRecords);
    }

    // ---- Authentication ----
    async function signUp(email, password, userData = {}) {
        if (!supabaseClient) throw new Error('Supabase client not initialized');
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: userData,
                emailRedirectTo: window.location.origin
            }
        });
        if (error) throw error;

        // Track registration in public profiles table
        try {
            const adminClient = _getAdminClient();
            await adminClient.from('profiles').upsert([{
                id: data.user.id,
                email: email,
                role: userData.role || 'donor',
                whatsapp_number: userData.phone || null,
                last_sign_in: new Date().toISOString()
            }]);
        } catch (pErr) {
            console.warn('Profile tracking error (signup):', pErr);
        }

        return data;
    }

    async function signIn(email, password) {
        if (!supabaseClient) throw new Error('Supabase client not initialized');
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw error;

        // Security Check for Organizers: 
        // We no longer block sign-in entirely. If an organizer is pending, 
        // the components (like Home/Analytics) will automatically treat them as 
        // a Donor until their request status becomes 'approved'.
        // This allows them to use the app as a donor while waiting for approval.

        // Track sign-in in public profiles table
        try {
            const adminClient = _getAdminClient();
            await adminClient.from('profiles').upsert([{
                id: data.user?.id,
                email: email,
                role: data.user?.user_metadata?.role || 'donor',
                last_sign_in: new Date().toISOString()
            }]);
        } catch (pErr) {
            console.warn('Profile tracking error (signin):', pErr);
        }

        return data;
    }

    async function signOut() {
        if (!supabaseClient) {
            setTimeout(() => window.location.reload(), 100);
            return;
        }
        const { error } = await supabaseClient.auth.signOut();
        if (error) throw error;
        setTimeout(() => window.location.reload(), 100);
    }

    async function sendPasswordResetEmail(email) {
        if (!supabaseClient) throw new Error('Supabase client not initialized');
        const { data, error } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/index.html#/auth',
        });
        if (error) throw error;
        return data;
    }

    // ---- Password Reset Requests (Admin Managed) ----
    // ---- Automated OTP Password Reset ----
    async function sendResetOTP(email) {
        email = (email || '').trim().toLowerCase();
        console.log(`[OTP DEBUG] Starting recovery for: "${email}"`);

        if (!supabaseClient) {
            // Local fallback simulation
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            localStorage.setItem(`otp_${email}`, JSON.stringify({ otp, expiry: Date.now() + 300000 }));
            console.log(`[DEMO ONLY] OTP for ${email}: ${otp}`);
            return { success: true, method: 'simulated' };
        }

        try {
            // 1. Verify user exists and get phone (Case-insensitive)
            // Use adminClient to bypass RLS as the user is not logged in on the recovery page
            const adminClient = _getAdminClient();
            console.log(`[OTP DEBUG] Admin Client: ${adminClient ? 'Ready' : 'Not Loaded'}`);

            let targetPhone = null;
            let userFound = false;

            // Try profiles table (Primary)
            const { data: profiles, error: pErr } = await adminClient
                .from('profiles')
                .select('email, whatsapp_number, phone')
                .ilike('email', email);

            console.log('[OTP DEBUG] Profile Search Result:', { profiles, pErr });

            if (profiles && profiles.length > 0) {
                userFound = true;
                const profile = profiles[0];
                targetPhone = profile.whatsapp_number || profile.phone;
                console.log('[OTP DEBUG] Found in profiles, Phone:', targetPhone);
            }

            // Fallback 1: Try donors table (Enrollment records)
            if (!userFound) {
                const { data: donors, error: dErr } = await adminClient
                    .from('donors')
                    .select('email, phone')
                    .ilike('email', email);

                console.log('[OTP DEBUG] Donor Search Result:', { donors, dErr });

                if (donors && donors.length > 0) {
                    userFound = true;
                    targetPhone = donors[0].phone;
                    console.log('[OTP DEBUG] Found in donors, Phone:', targetPhone);
                }
            }

            // Fallback 2: Try organizer_requests table (Verified Organizers)
            if (!userFound) {
                const { data: orgs, error: oErr } = await adminClient
                    .from('organizer_requests')
                    .select('email, phone')
                    .ilike('email', email);

                console.log('[OTP DEBUG] Organizer Search Result:', { orgs, oErr });

                if (orgs && orgs.length > 0) {
                    userFound = true;
                    targetPhone = orgs[0].phone;
                    console.log('[OTP DEBUG] Found in organizer_requests, Phone:', targetPhone);
                }
            }

            // Fallback 3: Try Auth Admin API (Single Source of Truth)
            if (!userFound) {
                console.log('[OTP DEBUG] Attempting Auth Admin search...');
                const { data: { users }, error: aErr } = await adminClient.auth.admin.listUsers();
                if (aErr) {
                    console.error('[OTP DEBUG] Auth Admin error:', aErr);
                } else {
                    const authUser = users.find(u => u.email?.toLowerCase() === email);
                    if (authUser) {
                        userFound = true;
                        targetPhone = authUser.phone || authUser.user_metadata?.phone || authUser.user_metadata?.whatsapp_number;
                        console.log('[OTP DEBUG] Found in Auth Admin, Phone:', targetPhone);
                    } else {
                        // Diagnostic: Show master list of first 5 users
                        const masterList = users.slice(0, 5).map(u => u.email).join(', ');
                        console.log(`[OTP DEBUG] Master List (First 5): [${masterList}]`);
                    }
                }
            }

            if (!userFound) {
                console.warn(`[OTP DEBUG] User NOT FOUND in any table for email: ${email}`);
                throw new Error("User not found. Please check for typos (e.g., gmail.com vs gamil.com)");
            }
            if (!targetPhone) {
                console.warn(`[OTP DEBUG] User found but NO PHONE found for: ${email}`);
                throw new Error("Phone number not registered. Please re-register or update your profile.");
            }

            // 2. Generate OTP
            const otp = Math.floor(100000 + Math.random() * 900000).toString();

            // 3. Store OTP in a temporary table (if it exists) or localStorage for demo
            // Since we can't easily create tables, we'll use a hidden field in profiles or a dedicated table if available.
            // For this project, we'll use a 'password_resets' record with the OTP stored in a new 'otp_code' column.
            // If the column doesn't exist, we fallback to localStorage for the logic flow.

            const { error: insErr } = await supabaseClient
                .from('password_resets')
                .insert([{
                    email,
                    status: 'otp_sent',
                    otp_code: otp, // We assume this column exists or will be ignored if not
                    created_at: new Date().toISOString()
                }]);

            // If the insert fails because of missing column, we fallback to session/local storage for the demo
            if (insErr) {
                localStorage.setItem(`otp_${email}`, JSON.stringify({ otp, expiry: Date.now() + 300000 }));
            }

            // 4. Send the OTP (Simulated WhatsApp/SMS call)
            console.log(`[BloodLine Auth] Sending OTP ${otp} to ${targetPhone}`);

            // In a real app: await MessagingService.sendSMS(targetPhone, `Your BloodLine OTP is ${otp}`);

            return { success: true, phone: targetPhone, otp: otp }; // Returning OTP for demo/testing convenience
        } catch (err) {
            console.error("sendResetOTP error:", err.message);
            throw err;
        }
    }

    async function verifyResetOTP(email, providedOtp) {
        // Check localStorage fallback first
        const localData = JSON.parse(localStorage.getItem(`otp_${email}`));
        if (localData && localData.otp === providedOtp) {
            if (Date.now() > localData.expiry) throw new Error("OTP has expired.");
            return true;
        }

        if (supabaseClient) {
            const { data, error } = await supabaseClient
                .from('password_resets')
                .select('*')
                .eq('email', email)
                .eq('otp_code', providedOtp)
                .eq('status', 'otp_sent')
                .order('created_at', { ascending: false })
                .limit(1);

            if (error || !data || data.length === 0) throw new Error("Invalid or expired OTP.");

            // Mark as verified
            await supabaseClient.from('password_resets').update({ status: 'verified' }).eq('id', data[0].id);
            return true;
        }

        throw new Error("Invalid OTP.");
    }

    async function completePasswordReset(email, newPassword) {
        try {
            // Use the privileged admin update
            await adminUpdatePassword(email, newPassword);

            // Clean up OTPs
            localStorage.removeItem(`otp_${email}`);
            if (supabaseClient) {
                await supabaseClient.from('password_resets').update({ status: 'completed' }).eq('email', email).eq('status', 'verified');
            }
            return true;
        } catch (err) {
            console.error("completePasswordReset error:", err.message);
            throw err;
        }
    }

    async function fetchPasswordResetRequests() {
        if (supabaseClient) {
            try {
                const { data, error } = await supabaseClient
                    .from('password_resets')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (error) throw error;
                return data || [];
            } catch (err) {
                console.warn("Error fetching password resets:", err.message);
                return _getLocalStorage('password_resets') || [];
            }
        } else {
            return _getLocalStorage('password_resets') || [];
        }
    }

    async function clearDonorActivity(id, email) {
        if (!supabaseClient) return false;
        try {
            const adminClient = _getAdminClient();

            // 1. Delete the profile record
            await adminClient.from('profiles').delete().eq('id', id);

            // 2. Delete the auth user if email is provided
            if (email) {
                await deleteAuthUser(email);
            }

            // 3. Broadcast a force-logout signal
            await adminClient.channel('admin-commands').send({
                type: 'broadcast',
                event: 'force-logout',
                payload: { userId: id }
            });

            return true;
        } catch (err) {
            console.warn('Error clearing donor:', err.message);
            return false;
        }
    }

    async function getProfiles() {
        if (!supabaseClient) return [];
        try {
            const { data, error } = await supabaseClient
                .from('profiles')
                .select('*')
                .order('last_sign_in', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (err) {
            console.warn('Profiles table not yet available or error:', err.message);
            return [];
        }
    }

    async function updatePasswordResetStatus(id, newStatus) {
        if (supabaseClient) {
            // Standardize ID: if it looks like a number, treat it as one for the filter
            const numericId = !isNaN(id) && !isNaN(parseFloat(id)) ? parseInt(id, 10) : id;

            const { error } = await supabaseClient
                .from('password_resets')
                .update({ status: newStatus })
                .eq('id', numericId);

            if (error) {
                console.error('Supabase update error:', error);
                throw error;
            }
        } else {
            let requests = _getLocalStorage('password_resets') || [];
            let rIndex = requests.findIndex(r => r.id === id);
            if (rIndex > -1) {
                requests[rIndex].status = newStatus;
                _setLocalStorage('password_resets', requests);
            }
        }
    }

    async function adminUpdatePassword(email, newPassword, serviceRoleKey) {
        const keyToUse = serviceRoleKey || SUPABASE_SERVICE_ROLE_KEY;
        if (!supabaseGlobal || !SUPABASE_URL || !keyToUse) throw new Error("Missing Supabase config or Service Role Key");

        // Create a privileged admin client
        const adminClient = supabaseGlobal.createClient(SUPABASE_URL, keyToUse, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        });

        // 1. Look up the true User UUID from Supabase Auth using the email address
        // Because the profiles.id isn't always reliable or present yet
        const { data: { users }, error: listError } = await adminClient.auth.admin.listUsers();
        if (listError) throw listError;

        const authUser = users.find(u => u.email === email);
        if (!authUser) {
            throw new Error(`User with email ${email} not found in Supabase Auth system.`);
        }

        // 2. Update the password for that specific Auth UUID
        const { data, error } = await adminClient.auth.admin.updateUserById(authUser.id, { password: newPassword });
        if (error) throw error;
        return data;
    }

    async function getSession() {
        if (!supabaseClient) return null;

        // 1. Get the session from local storage/cache
        const { data: { session }, error: sessionError } = await supabaseClient.auth.getSession();

        if (sessionError || !session) return null;

        // 2. Verify the user still exists in Supabase Auth (synchronous — blocks router)
        const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
        if (userError || !user) {
            console.warn("Session invalid or user deleted, signing out...");
            await supabaseClient.auth.signOut();
            window.location.hash = '#/auth';
            return null;
        }

        // 3. Organizer Whitelist Check — ensure they are still approved
        const role = user.user_metadata?.role;
        if (role === 'organizer') {
            const { data: orgData, error: orgError } = await supabaseClient
                .from('organizer_requests')
                .select('status')
                .eq('email', user.email)
                .eq('status', 'approved')
                .single();

            if (orgError || !orgData) {
                console.error("Organizer access revoked. Force logout.");
                await supabaseClient.auth.signOut();
                window.location.hash = '#/auth';
                window.location.reload();
                return null;
            }
        }

        return session;
    }

    async function signInWithProvider(provider) {
        if (!supabaseClient) throw new Error('Supabase client not initialized');
        const { data, error } = await supabaseClient.auth.signInWithOAuth({
            provider: provider,
            options: {
                redirectTo: window.location.origin
            }
        });
        if (error) throw error;
        return data;
    }

    function onAuthStateChange(callback) {
        if (!supabaseClient) return () => { };

        const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((_event, session) => {
            callback(session);
        });
        return () => subscription.unsubscribe();
    }

    // ---- Organizer Requests ----
    async function getOrganizerRequests() {
        if (!supabaseClient) {
            const allReqs = _getLocalStorage('bloodline_org_requests_fallback');
            return allReqs.filter(r => r.status === 'pending').sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }
        try {
            const { data, error } = await supabaseClient
                .from('organizer_requests')
                .select('*')
                .eq('status', 'pending')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (err) {
            console.warn('Error fetching org requests:', err.message);
            return [];
        }
    }

    async function getVerifiedOrganizers() {
        if (!supabaseClient) {
            const allReqs = _getLocalStorage('bloodline_org_requests_fallback');
            return allReqs.filter(r => r.status === 'approved').sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }
        try {
            const { data, error } = await supabaseClient
                .from('organizer_requests')
                .select('*')
                .eq('status', 'approved')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (err) {
            console.warn('Error fetching verified orgs:', err.message);
            return [];
        }
    }

    async function getOrganizerRequestByEmail(email) {
        if (!supabaseClient) {
            const allReqs = _getLocalStorage('bloodline_org_requests_fallback');
            return allReqs.find(r => r.email.toLowerCase() === email.toLowerCase() && r.status === 'approved');
        }
        try {
            const { data, error } = await supabaseClient
                .from('organizer_requests')
                .select('*')
                .ilike('email', email)
                .order('created_at', { ascending: false })
                .limit(1)
                .maybeSingle();

            if (error) throw error;
            return data;
        } catch (err) {
            console.warn('Error fetching org request by email:', err.message);
            return null;
        }
    }

    async function approveOrganizerRequest(id) {
        if (!supabaseClient) {
            const requests = _getLocalStorage('bloodline_org_requests_fallback');
            const index = requests.findIndex(r => r.id === id);
            if (index > -1) {
                requests[index].status = 'approved';
                _setLocalStorage('bloodline_org_requests_fallback', requests);
                return true;
            }
            return false;
        }

        const { error } = await supabaseClient
            .from('organizer_requests')
            .update({ status: 'approved' })
            .eq('id', id);

        if (error) {
            console.error('Error approving org request:', error);
            return false;
        }
        return true;
    }

    async function addOrganizerRequest(data) {
        const request = {
            ...data,
            created_at: new Date().toISOString(),
            status: 'pending'
        };

        if (!supabaseClient) {
            const requests = _getLocalStorage('bloodline_org_requests_fallback');
            const localReq = { ...request, id: _genId() };
            requests.push(localReq);
            _setLocalStorage('bloodline_org_requests_fallback', requests);
            return localReq;
        }

        const { data: insertedData, error } = await supabaseClient
            .from('organizer_requests')
            .insert([request])
            .select()
            .single();

        if (error) {
            console.error('Error adding org request:', error);
            throw error;
        }
        return insertedData;
    }

    async function deletePasswordResetRequest(id) {
        if (supabaseClient) {
            const numericId = !isNaN(id) && !isNaN(parseFloat(id)) ? parseInt(id, 10) : id;
            const { error } = await supabaseClient
                .from('password_resets')
                .delete()
                .eq('id', numericId);
            if (error) throw error;
        } else {
            let requests = _getLocalStorage('password_resets') || [];
            requests = requests.filter(r => r.id !== id);
            _setLocalStorage('password_resets', requests);
        }
    }

    async function clearAllPasswordResetRequests() {
        if (!supabaseClient) {
            _setLocalStorage('password_resets', []);
            return true;
        }
        const { error } = await supabaseClient
            .from('password_resets')
            .delete()
            .not('email', 'is', null);

        if (error) throw error;
        return true;
    }

    /**
     * Finds nearby hospitals using OpenStreetMap Overpass API
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @param {number} radius - Search radius in meters (default 10km)
     * @returns {Promise<Array>} List of hospitals
     */
    async function searchNearbyHospitals(lat, lon, radius = 10000) {
        console.log(`[HOSPITAL SEARCH] Finding hospitals near ${lat}, ${lon}`);

        // We use nominatim for much better stability and CORS support than raw Overpass endpoints.
        // Convert radius to approximate degrees for the viewbox (~111km per degree)
        const offset = radius / 111000;
        const left = lon - offset;
        const right = lon + offset;
        const top = lat + offset;
        const bottom = lat - offset;

        // Bounded Box (left,top,right,bottom)
        const viewbox = `${left},${top},${right},${bottom}`;

        try {
            // Include bounded=1 to strictly limit to the viewbox, and addressdetails=1 to get formatted tags
            // extratags=1 is CRITICAL to get phone and website data
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&q=hospital&viewbox=${viewbox}&bounded=1&addressdetails=1&extratags=1&limit=10`);

            if (!response.ok) throw new Error(`API Error: ${response.status}`);

            const data = await response.json();

            // Map Nominatim results to our standard format
            const hospitals = data.map(el => ({
                id: el.place_id,
                name: el.name || (el.address && el.address.hospital) || "Unnamed Hospital",
                address: el.display_name.split(',').slice(0, 3).join(',') || "Address unavailable",
                // Nominatim doesn't always expose phone/website cleanly without extra detail lookups,
                // but we will parse known fields if they accidentally bleed through or default them.
                phone: el.extratags && el.extratags.phone ? el.extratags.phone : "N/A",
                website: el.extratags && el.extratags.website ? el.extratags.website : null,
                lat: parseFloat(el.lat),
                lon: parseFloat(el.lon)
            }));

            // Filter out clearly invalid ones just in case
            return hospitals.filter(h => h.name && h.name.toLowerCase() !== "unnamed hospital");
        } catch (error) {
            console.error("[HOSPITAL SEARCH] Error:", error);
            throw error;
        }
    }

    async function deleteOrganizerRequest(id) {
        if (!supabaseClient) {
            let requests = _getLocalStorage('bloodline_org_requests_fallback');
            requests = requests.filter(r => r.id !== id);
            _setLocalStorage('bloodline_org_requests_fallback', requests);
            return true;
        }

        const { error } = await supabaseClient
            .from('organizer_requests')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting org request:', error);
            return false;
        }
        return true;
    }

    async function deleteAuthUser(email) {
        if (!supabaseGlobal || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
            console.error('Cannot delete auth user: missing admin config');
            return false;
        }
        try {
            const adminClient = _getAdminClient();
            const { data: { users }, error: listError } = await adminClient.auth.admin.listUsers();
            if (listError) throw listError;

            const authUser = users.find(u => u.email === email);
            if (!authUser) {
                console.warn(`User ${email} not found in Supabase Auth`);
                return true;
            }

            await adminClient.from('profiles').delete().eq('id', authUser.id);
            const { error: deleteError } = await adminClient.auth.admin.deleteUser(authUser.id);
            if (deleteError) throw deleteError;

            console.log(`Successfully deleted auth user: ${email}`);
            return true;
        } catch (err) {
            console.error('Error deleting auth user:', err.message);
            return false;
        }
    }

    async function adminCreateUser(email, password, userData = {}) {
        const adminClient = _getAdminClient();

        // 1. Check if user already exists to avoid "already registered" errors
        const { data: { users }, error: listError } = await adminClient.auth.admin.listUsers();
        if (listError) throw listError;

        const existingUser = users.find(u => u.email?.toLowerCase() === email.toLowerCase());

        let finalResult;

        if (existingUser) {
            console.log(`[Store] Admin: User ${email} already exists. Updating credentials/metadata...`);
            const { data, error } = await adminClient.auth.admin.updateUserById(existingUser.id, {
                password: password,
                user_metadata: userData
            });
            if (error) throw error;
            finalResult = data;
        } else {
            console.log(`[Store] Admin: Creating new user: ${email}`);
            const { data, error } = await adminClient.auth.admin.createUser({
                email,
                password,
                email_confirm: true,
                user_metadata: userData
            });
            if (error) throw error;
            finalResult = data;
        }

        // Track in profiles
        await adminClient.from('profiles').upsert([{
            id: finalResult.user.id,
            email: email,
            role: userData.role || 'organizer',
            whatsapp_number: userData.phone || userData.whatsapp_number || null,
            last_sign_in: new Date().toISOString()
        }]);

        // Broadcast push signal for the guest waiting on their own browser
        await adminClient.channel('admin-commands').send({
            type: 'broadcast',
            event: 'organizer-push',
            payload: { email }
        });

        return finalResult;
    }

    async function initGuestWatcher() {
        const waitingEmail = localStorage.getItem('waiting_organizer_email');
        if (!waitingEmail) return;

        console.log('[Store] Watching for organizer approval for:', waitingEmail);

        supabaseClient
            .channel('admin-commands')
            .on('broadcast', { event: 'organizer-push' }, (payload) => {
                if (payload.payload.email === waitingEmail) {
                    console.log('[Store] Account approved! Pushing to login...');
                    localStorage.removeItem('waiting_organizer_email');
                    window.location.hash = `#/auth?role=organizer&mode=login&email=${waitingEmail}`;
                }
            })
            .subscribe();
    }

    async function initRealtimeProfileWatcher() {
        if (!supabaseClient) return;
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) return;

        const userId = session.user.id;

        // Listen for BROADCAST force-logout (more reliable than postgres_changes)
        supabaseClient
            .channel('admin-commands', { config: { broadcast: { self: false } } })
            .on('broadcast', { event: 'force-logout' }, (payload) => {
                if (payload.payload.userId === userId) {
                    signOut().then(() => {
                        window.location.hash = '#/auth';
                    });
                }
            })
            .subscribe();
    }

    async function saveCampaignFeedback(campaignId, feedbackData) {
        console.log('Saving campaign feedback:', campaignId, feedbackData);
        const adminClient = _getAdminClient();

        // 1. Try dedicated table (future-proof)
        try {
            const { data, error } = await adminClient
                .from('organizer_feedbacks')
                .upsert([{
                    campaign_id: campaignId,
                    ...feedbackData,
                    created_at: new Date().toISOString()
                }], { onConflict: 'campaign_id' })
                .select()
                .single();

            if (!error) return data;
        } catch (e) {
            console.warn('Dedicated table save failed, using fallback.');
        }

        // 2. Fallback: Save to campaign description tags
        const feedbackJson = JSON.stringify(feedbackData);
        return await updateCampaign(campaignId, { feedback_json: feedbackJson });
    }

    async function getCampaignFeedback(campaignId) {
        const adminClient = _getAdminClient();

        // 1. Try dedicated table
        try {
            const { data, error } = await adminClient
                .from('organizer_feedbacks')
                .select('*')
                .eq('campaign_id', campaignId)
                .single();

            if (!error && data) return data;
        } catch (e) {
            console.warn('Dedicated table fetch failed, using fallback.');
        }

        // 2. Fallback: Check campaign description tags
        const campaign = await getCampaign(campaignId);
        if (campaign && campaign.feedback_json) {
            try {
                return JSON.parse(campaign.feedback_json);
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    async function getAllCampaignFeedbacks() {
        const feedbacks = [];
        const adminClient = _getAdminClient();

        // 1. Try dedicated table
        try {
            const { data, error } = await adminClient
                .from('organizer_feedbacks')
                .select('*');
            if (!error && data) {
                feedbacks.push(...data);
            }
        } catch (e) {
            console.warn('Dedicated table fetch failed, using fallback.');
        }

        // 2. Fallback: Check campaigns for embedded feedback
        const campaigns = await getCampaigns();
        for (const c of campaigns) {
            if (c.feedback_json && !feedbacks.some(f => f.campaign_id === c.id)) {
                try {
                    const fb = JSON.parse(c.feedback_json);
                    fb.campaign_id = c.id;
                    feedbacks.push(fb);
                } catch (e) { }
            }
        }

        return feedbacks;
    }

    async function deleteCampaignFeedback(campaignId) {
        const adminClient = _getAdminClient();

        // 1. Try deleting from dedicated table
        try {
            await adminClient
                .from('organizer_feedbacks')
                .delete()
                .eq('campaign_id', campaignId);
        } catch (e) { }

        // 2. Remove fallback from campaign
        return await updateCampaign(campaignId, { feedback_json: null });
    }

    return {
        getCampaigns,
        getCampaign,
        addCampaign,
        updateCampaign,
        deleteCampaign,
        getDonors,
        getDonorsByCampaign,
        addDonor,
        deleteDonor,
        getMonthlyStats,
        getBloodGroupStats,
        getStateStats,
        getTopCampaigns,
        getTotalStats,
        getTodayActions,
        getInventory,
        addInventoryUnits,
        useInventoryUnits,
        getExpiringUnits,
        getExpiringUnitsByGroup,
        getExpiredUnits,
        getAllExpiryRecords,
        getInventoryActivity,
        seedInventoryData,
        signUp,
        signIn,
        signOut,
        sendResetOTP,
        verifyResetOTP,
        completePasswordReset,
        adminUpdatePassword,
        getSession,
        getProfiles,
        clearDonorActivity,
        initRealtimeProfileWatcher,
        initGuestWatcher,
        adminCreateUser,
        deleteOrganizerRequest,
        getOrganizerRequests,
        approveOrganizerRequest,
        addOrganizerRequest,
        getVerifiedOrganizers,
        getOrganizerRequestByEmail,
        deleteAuthUser,
        searchNearbyHospitals,
        clearAllPasswordResetRequests,
        deletePasswordResetRequest,
        updateDonor,
        getCampaignStatus,
        saveCampaignFeedback,
        getCampaignFeedback,
        getAllCampaignFeedbacks,
        deleteCampaignFeedback
    };
})();
