/* ================================================
   BLOOD INVENTORY MANAGEMENT PAGE
   ================================================ */
function renderInventoryPage() {
    const inventory = Store.getInventory();
    const totalUnits = inventory.reduce((sum, item) => sum + item.units, 0);
    const lowStockItems = inventory.filter(item => item.units < item.lowThreshold);
    const expiringItems = Store.getExpiringUnits(7); // Expiring within 7 days
    const expiredItems = Store.getExpiredUnits();

    // Calculate availability percentage
    const maxCapacity = inventory.reduce((sum, item) => sum + item.maxCapacity, 0);
    const availabilityPct = maxCapacity > 0 ? Math.round((totalUnits / maxCapacity) * 100) : 0;

    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="page-enter page-section">
            <div class="section-header">
                <div class="section-tag">🩸 Inventory</div>
                <h2 class="section-title">Blood Inventory Dashboard</h2>
                <p class="section-subtitle">Real-time blood stock tracking, expiry monitoring, and low stock alerts</p>
            </div>

            <!-- Alert Banner -->
            ${lowStockItems.length > 0 ? `
            <div class="inv-alert-banner inv-alert-critical animate-on-scroll">
                <div class="inv-alert-icon">⚠️</div>
                <div class="inv-alert-content">
                    <div class="inv-alert-title">Low Stock Alert</div>
                    <div class="inv-alert-text">${lowStockItems.map(i => i.bloodGroup).join(', ')} ${lowStockItems.length === 1 ? 'is' : 'are'} running low! Immediate replenishment needed.</div>
                </div>
                <div class="inv-alert-pulse"></div>
            </div>
            ` : ''}

            ${expiringItems.length > 0 ? `
            <div class="inv-alert-banner inv-alert-warning animate-on-scroll">
                <div class="inv-alert-icon">⏰</div>
                <div class="inv-alert-content">
                    <div class="inv-alert-title">Expiry Warning</div>
                    <div class="inv-alert-text">${expiringItems.length} unit${expiringItems.length !== 1 ? 's' : ''} expiring within 7 days. Review and plan usage.</div>
                </div>
            </div>
            ` : ''}

            <!-- Summary Cards -->
            <div class="inv-summary-grid">
                <div class="inv-summary-card animate-on-scroll stagger-1">
                    <div class="inv-summary-icon">🩸</div>
                    <div class="inv-summary-value" data-count="${totalUnits}" data-format="comma">0</div>
                    <div class="inv-summary-label">Total Units</div>
                    <div class="inv-summary-trend">
                        <div class="inv-capacity-mini">
                            <div class="inv-capacity-mini-fill" style="width: ${availabilityPct}%"></div>
                        </div>
                        <span>${availabilityPct}% capacity</span>
                    </div>
                </div>
                <div class="inv-summary-card animate-on-scroll stagger-2">
                    <div class="inv-summary-icon">8️⃣</div>
                    <div class="inv-summary-value">8</div>
                    <div class="inv-summary-label">Blood Groups</div>
                    <div class="inv-summary-sub">All types tracked</div>
                </div>
                <div class="inv-summary-card inv-summary-card-alert animate-on-scroll stagger-3" ${lowStockItems.length > 0 ? 'data-alert="true"' : ''}>
                    <div class="inv-summary-icon">🔻</div>
                    <div class="inv-summary-value">${lowStockItems.length}</div>
                    <div class="inv-summary-label">Low Stock Alerts</div>
                    <div class="inv-summary-sub ${lowStockItems.length > 0 ? 'text-danger' : 'text-safe'}">${lowStockItems.length > 0 ? 'Needs attention' : 'All clear'}</div>
                </div>
                <div class="inv-summary-card animate-on-scroll stagger-4">
                    <div class="inv-summary-icon">⏳</div>
                    <div class="inv-summary-value">${expiringItems.length + expiredItems.length}</div>
                    <div class="inv-summary-label">Expiry Alerts</div>
                    <div class="inv-summary-sub">${expiredItems.length} expired, ${expiringItems.length} soon</div>
                </div>
            </div>

            <!-- Blood Group Cards Grid -->
            <div class="inv-section-title animate-on-scroll">
                <h3>📋 Blood Stock by Group</h3>
                <div class="inv-legend">
                    <span class="inv-legend-item"><span class="inv-legend-dot inv-legend-safe"></span> Adequate</span>
                    <span class="inv-legend-item"><span class="inv-legend-dot inv-legend-warn"></span> Low</span>
                    <span class="inv-legend-item"><span class="inv-legend-dot inv-legend-critical"></span> Critical</span>
                </div>
            </div>
            <div class="inv-blood-grid">
                ${inventory.map((item, idx) => {
        const pct = item.maxCapacity > 0 ? Math.round((item.units / item.maxCapacity) * 100) : 0;
        const status = item.units <= item.criticalThreshold ? 'critical' : (item.units <= item.lowThreshold ? 'low' : 'adequate');
        const statusLabel = status === 'critical' ? 'CRITICAL' : (status === 'low' ? 'LOW' : 'ADEQUATE');
        const itemExpiring = Store.getExpiringUnitsByGroup(item.bloodGroup, 7);

        return `
                    <div class="inv-blood-card inv-blood-${status}" id="inv-card-${item.bloodGroup.replace('+', 'pos').replace('-', 'neg')}">
                        <div class="inv-blood-card-header">
                            <div class="inv-blood-type">${item.bloodGroup}</div>
                            <div class="inv-blood-status inv-status-${status}">
                                <span class="inv-status-dot"></span>
                                ${statusLabel}
                            </div>
                        </div>
                        <div class="inv-blood-units">
                            <span class="inv-units-number">${item.units}</span>
                            <span class="inv-units-label">units</span>
                        </div>
                        <div class="inv-blood-bar-container">
                            <div class="inv-blood-bar">
                                <div class="inv-blood-bar-fill inv-bar-${status}" style="width: ${pct}%"></div>
                            </div>
                            <div class="inv-blood-bar-labels">
                                <span>0</span>
                                <span>${item.maxCapacity}</span>
                            </div>
                        </div>
                        <div class="inv-blood-footer">
                            <div class="inv-blood-meta">
                                <span class="inv-meta-item" title="Expiring within 7 days">⏰ ${itemExpiring.length} expiring</span>
                                <span class="inv-meta-item" title="Last updated">🔄 ${_formatTimeAgo(item.lastUpdated)}</span>
                            </div>
                        </div>
                        <div class="inv-blood-actions">
                            <button class="inv-btn inv-btn-add" onclick="InventoryActions.showAddModal('${item.bloodGroup}')">+ Add Units</button>
                            <button class="inv-btn inv-btn-use" onclick="InventoryActions.showUseModal('${item.bloodGroup}')">− Use Units</button>
                        </div>
                    </div>
                    `;
    }).join('')}
            </div>

            <!-- Expiry Tracking Section -->
            <div class="inv-section-title animate-on-scroll" style="margin-top: 48px;">
                <h3>⏳ Expiry Tracking</h3>
                <div class="inv-expiry-filter">
                    <button class="inv-filter-btn active" data-filter="all" onclick="InventoryActions.filterExpiry('all')">All</button>
                    <button class="inv-filter-btn" data-filter="expired" onclick="InventoryActions.filterExpiry('expired')">Expired</button>
                    <button class="inv-filter-btn" data-filter="expiring" onclick="InventoryActions.filterExpiry('expiring')">Expiring Soon</button>
                    <button class="inv-filter-btn" data-filter="fresh" onclick="InventoryActions.filterExpiry('fresh')">Fresh</button>
                </div>
            </div>
            <div class="inv-expiry-table-container">
                <table class="inv-expiry-table" id="inv-expiry-table">
                    <thead>
                        <tr>
                            <th>Blood Group</th>
                            <th>Donation Date</th>
                            <th>Expiry Date</th>
                            <th>Days Left</th>
                            <th>Donor ID</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${_renderExpiryRows(Store.getAllExpiryRecords())}
                    </tbody>
                </table>
                ${Store.getAllExpiryRecords().length === 0 ? '<div class="inv-empty-state"><div class="inv-empty-icon">📦</div><p>No blood units in inventory yet.<br/>Add units to start tracking expiry dates.</p></div>' : ''}
            </div>

            <!-- Inventory Activity Chart -->
            <div class="inv-charts-row animate-on-scroll" style="margin-top: 40px;">
                <div class="chart-card">
                    <div class="chart-card-header">
                        <h3 class="chart-title">📊 Stock Distribution</h3>
                        <span style="font-size:0.78rem;color:var(--text-muted)">Current inventory levels</span>
                    </div>
                    <div class="chart-canvas-container">
                        <canvas id="inv-stock-chart"></canvas>
                    </div>
                </div>
                <div class="chart-card">
                    <div class="chart-card-header">
                        <h3 class="chart-title">🔄 Recent Activity</h3>
                    </div>
                    <div class="inv-activity-feed" id="inv-activity-feed">
                        ${_renderActivityFeed(Store.getInventoryActivity())}
                    </div>
                </div>
            </div>
        </div>

        <!-- Add Units Modal -->
        <div class="inv-modal-overlay" id="inv-add-modal" style="display:none">
            <div class="inv-modal">
                <div class="inv-modal-header">
                    <h3>➕ Add Blood Units</h3>
                    <button class="inv-modal-close" onclick="InventoryActions.closeModals()">&times;</button>
                </div>
                <div class="inv-modal-body">
                    <div class="form-group">
                        <label>Blood Group</label>
                        <select id="inv-add-group" class="inv-input">
                            <option value="A+">A+</option>
                            <option value="A-">A−</option>
                            <option value="B+">B+</option>
                            <option value="B-">B−</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB−</option>
                            <option value="O+">O+</option>
                            <option value="O-">O−</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Number of Units</label>
                        <input type="number" id="inv-add-units" class="inv-input" min="1" max="100" value="1" placeholder="Enter units" />
                    </div>
                    <div class="form-group">
                        <label>Donor ID (optional)</label>
                        <input type="text" id="inv-add-donor" class="inv-input" placeholder="e.g. DN-00123" />
                    </div>
                    <div class="form-group">
                        <label>Donation Date</label>
                        <input type="date" id="inv-add-date" class="inv-input" value="${new Date().toISOString().split('T')[0]}" />
                    </div>
                </div>
                <div class="inv-modal-footer">
                    <button class="btn btn-secondary" onclick="InventoryActions.closeModals()">Cancel</button>
                    <button class="btn btn-primary" onclick="InventoryActions.confirmAdd()">Add Units</button>
                </div>
            </div>
        </div>

        <!-- Use Units Modal -->
        <div class="inv-modal-overlay" id="inv-use-modal" style="display:none">
            <div class="inv-modal">
                <div class="inv-modal-header">
                    <h3>➖ Dispatch Blood Units</h3>
                    <button class="inv-modal-close" onclick="InventoryActions.closeModals()">&times;</button>
                </div>
                <div class="inv-modal-body">
                    <div class="form-group">
                        <label>Blood Group</label>
                        <select id="inv-use-group" class="inv-input">
                            <option value="A+">A+</option>
                            <option value="A-">A−</option>
                            <option value="B+">B+</option>
                            <option value="B-">B−</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB−</option>
                            <option value="O+">O+</option>
                            <option value="O-">O−</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Units to Dispatch</label>
                        <input type="number" id="inv-use-units" class="inv-input" min="1" max="100" value="1" placeholder="Enter units" />
                    </div>
                    <div class="form-group">
                        <label>Reason</label>
                        <select id="inv-use-reason" class="inv-input">
                            <option value="transfusion">Patient Transfusion</option>
                            <option value="transfer">Hospital Transfer</option>
                            <option value="expired">Expired / Discard</option>
                            <option value="testing">Testing / QC</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>
                <div class="inv-modal-footer">
                    <button class="btn btn-secondary" onclick="InventoryActions.closeModals()">Cancel</button>
                    <button class="btn btn-primary" onclick="InventoryActions.confirmUse()">Dispatch</button>
                </div>
            </div>
        </div>

        <!-- Toast Notification -->
        <div class="inv-toast" id="inv-toast" style="display:none">
            <div class="inv-toast-icon" id="inv-toast-icon">✅</div>
            <div class="inv-toast-message" id="inv-toast-message"></div>
        </div>
    `;

    // Draw stock chart
    setTimeout(() => {
        const chartCanvas = document.getElementById('inv-stock-chart');
        if (chartCanvas) {
            Charts.drawBarChart(chartCanvas, {
                labels: inventory.map(i => i.bloodGroup),
                values: inventory.map(i => i.units)
            });
        }
        Animations.initScrollAnimations();
        Animations.initRipples();
    }, 200);
}

/* ---- Helper: Format time ago ---- */
function _formatTimeAgo(isoDate) {
    if (!isoDate) return 'Never';
    const diff = Date.now() - new Date(isoDate).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

/* ---- Helper: Render expiry table rows ---- */
function _renderExpiryRows(records) {
    if (!records || records.length === 0) return '';
    return records.map(r => {
        const daysLeft = Math.ceil((new Date(r.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
        let statusClass = 'inv-expiry-fresh';
        let statusText = 'Fresh';
        if (daysLeft <= 0) { statusClass = 'inv-expiry-expired'; statusText = 'Expired'; }
        else if (daysLeft <= 7) { statusClass = 'inv-expiry-soon'; statusText = 'Expiring Soon'; }
        else if (daysLeft <= 14) { statusClass = 'inv-expiry-warn'; statusText = 'Expiring'; }

        return `
            <tr class="${statusClass}" data-status="${daysLeft <= 0 ? 'expired' : (daysLeft <= 7 ? 'expiring' : 'fresh')}">
                <td><span class="inv-table-group">${r.bloodGroup}</span></td>
                <td>${new Date(r.donationDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td>${new Date(r.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td><span class="inv-days-badge ${statusClass}">${daysLeft <= 0 ? 'Expired' : daysLeft + 'd'}</span></td>
                <td><span class="inv-donor-id">${r.donorId || '—'}</span></td>
                <td><span class="inv-status-badge ${statusClass}">${statusText}</span></td>
            </tr>
        `;
    }).join('');
}

/* ---- Helper: Render activity feed ---- */
function _renderActivityFeed(activities) {
    if (!activities || activities.length === 0) {
        return '<div class="inv-empty-feed"><p>No activity yet</p></div>';
    }
    return activities.slice(0, 10).map(a => {
        const icon = a.type === 'add' ? '🟢' : (a.type === 'use' ? '🔴' : '⚪');
        const action = a.type === 'add' ? 'Added' : (a.type === 'use' ? 'Dispatched' : 'Updated');
        return `
            <div class="inv-activity-item">
                <div class="inv-activity-icon">${icon}</div>
                <div class="inv-activity-info">
                    <div class="inv-activity-text">
                        <strong>${action}</strong> ${a.units} unit${a.units !== 1 ? 's' : ''} of <strong>${a.bloodGroup}</strong>
                        ${a.reason ? `<span class="inv-activity-reason">— ${a.reason}</span>` : ''}
                    </div>
                    <div class="inv-activity-time">${_formatTimeAgo(a.timestamp)}</div>
                </div>
            </div>
        `;
    }).join('');
}

/* ---- Inventory Actions (Modal interactions) ---- */
const InventoryActions = (() => {
    function showAddModal(bloodGroup) {
        const modal = document.getElementById('inv-add-modal');
        if (modal) {
            modal.style.display = 'flex';
            if (bloodGroup) {
                document.getElementById('inv-add-group').value = bloodGroup;
            }
        }
    }

    function showUseModal(bloodGroup) {
        const modal = document.getElementById('inv-use-modal');
        if (modal) {
            modal.style.display = 'flex';
            if (bloodGroup) {
                document.getElementById('inv-use-group').value = bloodGroup;
            }
        }
    }

    function closeModals() {
        document.getElementById('inv-add-modal').style.display = 'none';
        document.getElementById('inv-use-modal').style.display = 'none';
    }

    function confirmAdd() {
        const group = document.getElementById('inv-add-group').value;
        const units = parseInt(document.getElementById('inv-add-units').value) || 0;
        const donorId = document.getElementById('inv-add-donor').value.trim();
        const donationDate = document.getElementById('inv-add-date').value;

        if (units < 1) {
            showToast('Please enter at least 1 unit', 'error');
            return;
        }

        Store.addInventoryUnits(group, units, donorId, donationDate);
        closeModals();
        showToast(`Added ${units} unit${units !== 1 ? 's' : ''} of ${group} successfully!`, 'success');
        renderInventoryPage();
    }

    function confirmUse() {
        const group = document.getElementById('inv-use-group').value;
        const units = parseInt(document.getElementById('inv-use-units').value) || 0;
        const reason = document.getElementById('inv-use-reason').value;

        if (units < 1) {
            showToast('Please enter at least 1 unit', 'error');
            return;
        }

        const currentStock = Store.getInventory().find(i => i.bloodGroup === group);
        if (currentStock && currentStock.units < units) {
            showToast(`Not enough ${group} units! Only ${currentStock.units} available.`, 'error');
            return;
        }

        Store.useInventoryUnits(group, units, reason);
        closeModals();
        showToast(`Dispatched ${units} unit${units !== 1 ? 's' : ''} of ${group}`, 'success');
        renderInventoryPage();
    }

    function filterExpiry(filter) {
        // Update active button
        document.querySelectorAll('.inv-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        // Filter table rows
        const rows = document.querySelectorAll('#inv-expiry-table tbody tr');
        rows.forEach(row => {
            const status = row.dataset.status;
            if (filter === 'all') {
                row.style.display = '';
            } else {
                row.style.display = status === filter ? '' : 'none';
            }
        });
    }

    function showToast(message, type) {
        const toast = document.getElementById('inv-toast');
        const toastIcon = document.getElementById('inv-toast-icon');
        const toastMsg = document.getElementById('inv-toast-message');

        toastIcon.textContent = type === 'success' ? '✅' : '❌';
        toastMsg.textContent = message;
        toast.className = `inv-toast inv-toast-${type}`;
        toast.style.display = 'flex';

        setTimeout(() => {
            toast.classList.add('inv-toast-hide');
            setTimeout(() => { toast.style.display = 'none'; }, 300);
        }, 3000);
    }

    return { showAddModal, showUseModal, closeModals, confirmAdd, confirmUse, filterExpiry, showToast };
})();
