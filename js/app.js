// Main Application Controller (Vendor Rejection Monthly Custom Sheet & Workflow)

document.addEventListener('DOMContentLoaded', () => {
    let currentStage = 'all';
    let currentSearch = '';
    let currentFromDate = '';
    let currentToDate = '';

    // DOM Elements
    const searchInput = document.getElementById('searchInput');
    const filterFromDate = document.getElementById('filterFromDate');
    const filterToDate = document.getElementById('filterToDate');
    const btnApplyDateFilter = document.getElementById('btnApplyDateFilter');

    const btnResetFilters = document.getElementById('btnResetFilters');
    const btnResetData = document.getElementById('btnResetData');
    const btnOpenAddModal = document.getElementById('btnOpenAddModal');
    const btnPrintReport = document.getElementById('btnPrintReport');

    // Stage Window Action Bar Elements
    const activeStageTitle = document.getElementById('activeStageTitle');
    const activeStageSubtitle = document.getElementById('activeStageSubtitle');
    const btnStageUploadExcel = document.getElementById('btnStageUploadExcel');
    const btnStageDownloadExcel = document.getElementById('btnStageDownloadExcel');
    const btnStageManualEntry = document.getElementById('btnStageManualEntry');

    // KPI Card Elements
    const titleProdQty = document.getElementById('titleProdQty');
    const subtextProdQty = document.getElementById('subtextProdQty');
    const kpiProductionQty = document.getElementById('kpiProductionQty');

    const titleAcceptedQty = document.getElementById('titleAcceptedQty');
    const kpiAcceptedQty = document.getElementById('kpiAcceptedQty');
    const kpiYieldRate = document.getElementById('kpiYieldRate');

    const titleRejection = document.getElementById('titleRejection');
    const kpiRejectionQty = document.getElementById('kpiRejectionQty');
    const kpiRejectionMetrics = document.getElementById('kpiRejectionMetrics');

    const titleRework = document.getElementById('titleRework');
    const kpiReworkQty = document.getElementById('kpiReworkQty');
    const kpiReworkMetrics = document.getElementById('kpiReworkMetrics');

    const titleTotalNC = document.getElementById('titleTotalNC');
    const kpiTotalNCPPM = document.getElementById('kpiTotalNCPPM');
    const kpiTotalNCMetrics = document.getElementById('kpiTotalNCMetrics');

    // Chart Card Elements
    const paretoCard = document.getElementById('paretoCard');
    const stageBreakdownCard = document.getElementById('stageBreakdownCard');
    const typeCompareCard = document.getElementById('typeCompareCard');
    const topPartsCard = document.getElementById('topPartsCard');

    const tableHeaderRow = document.getElementById('tableHeaderRow');
    const tableBody = document.getElementById('tableBody');
    const recordCountLabel = document.getElementById('recordCountLabel');

    // Record Modal Elements
    const recordModal = document.getElementById('recordModal');
    const modalTitle = document.getElementById('modalTitle');
    const btnCloseModal = document.getElementById('btnCloseModal');
    const btnCancelModal = document.getElementById('btnCancelModal');
    const recordForm = document.getElementById('recordForm');

    // Form inputs
    const formRecordId = document.getElementById('formRecordId');
    const formDate = document.getElementById('formDate');
    const lblDate = document.getElementById('lblDate');
    const formVendorGroup = document.getElementById('formVendorGroup');
    const formVendor = document.getElementById('formVendor');

    const formPartNo = document.getElementById('formPartNo');
    const formHeatCode = document.getElementById('formHeatCode');
    const formHeatCodeGroup = document.getElementById('formHeatCodeGroup');

    const formProdQtyGroup = document.getElementById('formProdQtyGroup');
    const formProductionQty = document.getElementById('formProductionQty');
    const lblProductionQty = document.getElementById('lblProductionQty');

    const formAcceptedGroup = document.getElementById('formAcceptedGroup');
    const formAcceptedQty = document.getElementById('formAcceptedQty');

    const formHighHardnessGroup = document.getElementById('formHighHardnessGroup');
    const formHighHardnessQty = document.getElementById('formHighHardnessQty');

    const formLowHardnessGroup = document.getElementById('formLowHardnessGroup');
    const formLowHardnessQty = document.getElementById('formLowHardnessQty');

    const formMatDefectGroup = document.getElementById('formMatDefectGroup');
    const formMatDefectReason = document.getElementById('formMatDefectReason');

    const formProcRejectionGroup = document.getElementById('formProcRejectionGroup');
    const formProcRejectionReason = document.getElementById('formProcRejectionReason');

    const formStdRejectionGroup = document.getElementById('formStdRejectionGroup');
    const formRejectionQty = document.getElementById('formRejectionQty');
    const lblRejectionQty = document.getElementById('lblRejectionQty');

    const formRejectionReasonGroup = document.getElementById('formRejectionReasonGroup');
    const formRejectionReason = document.getElementById('formRejectionReason');

    const formStdReworkGroup = document.getElementById('formStdReworkGroup');
    const formReworkQty = document.getElementById('formReworkQty');
    const formReworkReasonGroup = document.getElementById('formReworkReasonGroup');
    const formReworkReason = document.getElementById('formReworkReason');

    // Upload Modal Elements
    const uploadModal = document.getElementById('uploadModal');
    const uploadModalTitle = document.getElementById('uploadModalTitle');
    const uploadModalDesc = document.getElementById('uploadModalDesc');
    const btnCloseUploadModal = document.getElementById('btnCloseUploadModal');
    const btnCancelUploadModal = document.getElementById('btnCancelUploadModal');
    const csvFileInput = document.getElementById('csvFileInput');
    const btnSelectCSVFile = document.getElementById('btnSelectCSVFile');
    const selectedFileName = document.getElementById('selectedFileName');
    const btnDownloadTemplate = document.getElementById('btnDownloadTemplate');
    const btnProcessUpload = document.getElementById('btnProcessUpload');

    let selectedFileForImport = null;

    function init() {
        formDate.value = new Date().toISOString().split('T')[0];
        setupEventListeners();
        updateStageBadgeCounts();
        updateStageWindowHeader();
        renderDashboard();
    }

    function updateStageBadgeCounts() {
        const allRecords = dataStore.getAllRecords();
        document.getElementById('countAll').textContent = allRecords.length;

        Object.keys(STAGES).forEach(sKey => {
            const count = allRecords.filter(r => r.stage === sKey).length;
            const badgeId = 'count' + sKey.charAt(0).toUpperCase() + sKey.slice(1).replace('_', '');
            const badgeElem = document.getElementById(badgeId);
            if (badgeElem) {
                badgeElem.textContent = count;
            }
        });
    }

    function updateStageWindowHeader(metrics = null) {
        let statsText = '';
        if (metrics && metrics.totalProductionQty > 0) {
            if (currentStage === 'heat_treatment') {
                statsText = ` • Total Rework: ${metrics.overallReworkRate}% (${metrics.reworkPPM.toLocaleString()} PPM) | First Pass Yield: ${metrics.firstPassYield}%`;
            } else if (currentStage === 'vendor_machining') {
                statsText = ` • Total Vendor Rejection Qty: ${metrics.totalRejectionQty.toLocaleString()} Pcs | Active Suppliers: ${metrics.totalRecords}`;
            } else {
                statsText = ` • Rejection: ${metrics.overallRejectionRate}% (${metrics.rejectionPPM.toLocaleString()} PPM) | Rework: ${metrics.overallReworkRate}% (${metrics.reworkPPM.toLocaleString()} PPM) | Yield: ${metrics.firstPassYield}%`;
            }
        }

        if (currentStage === 'all') {
            activeStageTitle.innerHTML = `<i class="fa-solid fa-layer-group text-blue"></i> All Stages Quality Window`;
            activeStageSubtitle.textContent = `Viewing complete quality inspection dataset across all manufacturing & supplier stages.${statsText}`;
            btnStageUploadExcel.innerHTML = `<i class="fa-solid fa-file-excel"></i> Upload All Stages Excel Sheet`;
            btnStageDownloadExcel.innerHTML = `<i class="fa-solid fa-file-export"></i> Download All Stages Excel Sheet`;
            btnStageManualEntry.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> + Manual Entry`;

            if (stageBreakdownCard) stageBreakdownCard.style.display = 'flex';
            if (typeCompareCard) typeCompareCard.style.display = 'flex';
            if (topPartsCard) {
                topPartsCard.style.display = 'flex';
                topPartsCard.classList.remove('col-12');
                topPartsCard.classList.add('col-6');
            }
            if (paretoCard) {
                paretoCard.classList.remove('col-6', 'col-12');
                paretoCard.classList.add('col-8');
            }
        } else {
            const stageInfo = STAGES[currentStage];
            const sName = stageInfo ? stageInfo.name : currentStage;
            const sColor = stageInfo ? stageInfo.color : '#2563eb';
            const sIcon = stageInfo ? stageInfo.icon : 'fa-cogs';

            activeStageTitle.innerHTML = `<i class="fa-solid ${sIcon}" style="color: ${sColor};"></i> ${sName} Window`;
            activeStageSubtitle.textContent = `Dedicated inspection analytics, Excel sheet upload/export, and manual entry for ${sName}.${statsText}`;

            btnStageUploadExcel.innerHTML = `<i class="fa-solid fa-file-excel"></i> Upload ${sName} Excel Sheet`;
            btnStageDownloadExcel.innerHTML = `<i class="fa-solid fa-file-export"></i> Download ${sName} Excel Sheet`;
            btnStageManualEntry.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> + Manual Entry for ${sName}`;

            if (stageBreakdownCard) stageBreakdownCard.style.display = 'none';
            if (typeCompareCard) typeCompareCard.style.display = 'none';
            if (topPartsCard) {
                topPartsCard.style.display = 'flex';
                topPartsCard.classList.remove('col-12');
                topPartsCard.classList.add('col-6');
            }
            if (paretoCard) {
                paretoCard.classList.remove('col-8', 'col-12');
                paretoCard.classList.add('col-6');
            }
        }
    }

    function parseToTime(dateStr, isEndOfDay = false) {
        if (!dateStr) return null;
        try {
            const cleanStr = String(dateStr).trim().split('T')[0];
            const parts = cleanStr.split('-');
            if (parts.length === 3) {
                const year = parseInt(parts[0], 10);
                const month = parseInt(parts[1], 10) - 1;
                const day = parseInt(parts[2], 10);
                const d = isEndOfDay 
                    ? new Date(year, month, day, 23, 59, 59, 999) 
                    : new Date(year, month, day, 0, 0, 0, 0);
                return d.getTime();
            }
            const fallback = new Date(cleanStr).getTime();
            return isNaN(fallback) ? null : fallback;
        } catch (e) {
            return null;
        }
    }

    function getFilteredRecords() {
        let records = dataStore.getAllRecords();

        if (currentStage !== 'all') {
            records = records.filter(r => r.stage === currentStage);
        }

        const fromTime = parseToTime(currentFromDate, false);
        if (fromTime) {
            records = records.filter(r => {
                const recTime = parseToTime(r.date, false);
                return recTime !== null && recTime >= fromTime;
            });
        }

        const toTime = parseToTime(currentToDate, true);
        if (toTime) {
            records = records.filter(r => {
                const recTime = parseToTime(r.date, false);
                return recTime !== null && recTime <= toTime;
            });
        }

        if (currentSearch.trim() !== '') {
            const query = currentSearch.toLowerCase();
            records = records.filter(r =>
                (r.id && r.id.toLowerCase().includes(query)) ||
                (r.partNo && r.partNo.toLowerCase().includes(query)) ||
                (r.vendor && r.vendor.toLowerCase().includes(query)) ||
                (r.heatCode && r.heatCode.toLowerCase().includes(query)) ||
                (r.materialDefectReason && r.materialDefectReason.toLowerCase().includes(query)) ||
                (r.processRejectionReason && r.processRejectionReason.toLowerCase().includes(query)) ||
                (r.reworkReason && r.reworkReason.toLowerCase().includes(query)) ||
                (r.rejectionReason && r.rejectionReason.toLowerCase().includes(query))
            );
        }

        return records;
    }

    function renderDashboard() {
        const filteredRecords = getFilteredRecords();
        const metrics = dataStore.getSummaryMetrics(filteredRecords);

        updateStageWindowHeader(metrics);

        if (currentStage === 'vendor_machining') {
            // Vendor Rejection Mode KPIs
            const uniqueVendors = new Set(filteredRecords.map(r => r.vendor || 'Supplier A')).size;
            
            let matDefectQty = 0;
            let procRejectionQty = 0;
            filteredRecords.forEach(r => {
                if (r.materialDefectReason && r.materialDefectReason !== 'None') {
                    matDefectQty += Number(r.rejectionQty || r.productionQty) || 0;
                } else if (r.processRejectionReason && r.processRejectionReason !== 'None') {
                    procRejectionQty += Number(r.rejectionQty || r.productionQty) || 0;
                } else {
                    matDefectQty += Number(r.rejectionQty || r.productionQty) || 0;
                }
            });

            titleProdQty.textContent = 'Total Vendor Rejection Qty';
            subtextProdQty.textContent = 'Monthly Rejection Total';
            kpiProductionQty.textContent = metrics.totalRejectionQty.toLocaleString();

            titleAcceptedQty.textContent = 'Active Indian Suppliers';
            kpiAcceptedQty.textContent = uniqueVendors.toLocaleString();
            kpiYieldRate.textContent = `${filteredRecords.length} Monthly Submissions`;

            titleRejection.textContent = 'Material Defect Qty';
            kpiRejectionQty.textContent = matDefectQty.toLocaleString();
            kpiRejectionMetrics.textContent = `Raw Material Defects`;

            titleRework.textContent = 'Process Rejection Qty';
            kpiReworkQty.textContent = procRejectionQty.toLocaleString();
            kpiReworkMetrics.textContent = `Machining / Process Defects`;

            titleTotalNC.textContent = 'Supplier Quality Rating';
            kpiTotalNCPPM.textContent = `${metrics.totalRejectionQty > 0 ? (100 - (metrics.totalRejectionQty / 1000)).toFixed(1) : '100'}%`;
            kpiTotalNCMetrics.textContent = `Vendor Rejection Metric`;

        } else if (currentStage === 'heat_treatment') {
            // Heat Treatment Mode KPIs
            let totalHH = 0;
            let totalLH = 0;
            filteredRecords.forEach(r => {
                totalHH += Number(r.highHardnessQty) || 0;
                totalLH += Number(r.lowHardnessQty) || 0;
            });

            const prod = metrics.totalProductionQty || 1;
            const hhRate = ((totalHH / prod) * 100).toFixed(2);
            const hhPPM = Math.round((totalHH / prod) * 1000000);

            const lhRate = ((totalLH / prod) * 100).toFixed(2);
            const lhPPM = Math.round((totalLH / prod) * 1000000);

            titleProdQty.textContent = 'Total Production Qty';
            subtextProdQty.textContent = 'Inspected Output';
            kpiProductionQty.textContent = metrics.totalProductionQty.toLocaleString();

            titleAcceptedQty.textContent = 'Accepted Qty & Yield';
            kpiAcceptedQty.textContent = metrics.totalAcceptedQty.toLocaleString();
            kpiYieldRate.textContent = `${metrics.firstPassYield}% First Pass Yield`;

            titleRejection.textContent = 'High Hardness Rework';
            kpiRejectionQty.textContent = totalHH.toLocaleString();
            kpiRejectionMetrics.textContent = `${hhRate}% | ${hhPPM.toLocaleString()} PPM`;

            titleRework.textContent = 'Low Hardness Rework';
            kpiReworkQty.textContent = totalLH.toLocaleString();
            kpiReworkMetrics.textContent = `${lhRate}% | ${lhPPM.toLocaleString()} PPM`;

            titleTotalNC.textContent = 'Total HT Rework PPM';
            kpiTotalNCPPM.textContent = `${metrics.reworkPPM.toLocaleString()} PPM`;
            kpiTotalNCMetrics.textContent = `${metrics.totalReworkQty.toLocaleString()} Total Rework Pcs (${metrics.overallReworkRate}%)`;
        } else {
            // Standard Mode KPIs
            titleProdQty.textContent = 'Total Production Qty';
            subtextProdQty.textContent = 'Inspected Output';
            kpiProductionQty.textContent = metrics.totalProductionQty.toLocaleString();

            titleAcceptedQty.textContent = 'Accepted Qty & Yield';
            kpiAcceptedQty.textContent = metrics.totalAcceptedQty.toLocaleString();
            kpiYieldRate.textContent = `${metrics.firstPassYield}% First Pass Yield`;

            titleRejection.textContent = 'Rejection Qty & PPM';
            kpiRejectionQty.textContent = metrics.totalRejectionQty.toLocaleString();
            kpiRejectionMetrics.textContent = `${metrics.overallRejectionRate}% | ${metrics.rejectionPPM.toLocaleString()} PPM`;

            titleRework.textContent = 'Rework Qty & PPM';
            kpiReworkQty.textContent = metrics.totalReworkQty.toLocaleString();
            kpiReworkMetrics.textContent = `${metrics.overallReworkRate}% | ${metrics.reworkPPM.toLocaleString()} PPM`;

            titleTotalNC.textContent = 'Total Non-Conformance PPM';
            kpiTotalNCPPM.textContent = `${metrics.totalNCPPM.toLocaleString()} PPM`;
            kpiTotalNCMetrics.textContent = `${metrics.totalNCQty.toLocaleString()} Non-Conforming Pcs (${((metrics.totalNCQty / (metrics.totalProductionQty || 1)) * 100).toFixed(2)}%)`;
        }

        // Render Charts & Table
        chartManager.renderAllCharts(filteredRecords);
        renderTable(filteredRecords);
    }

    function renderTable(records) {
        tableBody.innerHTML = '';
        recordCountLabel.textContent = `Showing ${records.length} record${records.length !== 1 ? 's' : ''}`;

        const isHTWindow = currentStage === 'heat_treatment';
        const isVendorWindow = currentStage === 'vendor_machining';

        if (isVendorWindow) {
            tableHeaderRow.innerHTML = `
                <th>Month & Entry ID</th>
                <th>Vendor / Supplier Name</th>
                <th>Part Number</th>
                <th>Rejection Qty</th>
                <th>Reason for Material Defect</th>
                <th>Reason for Process Rejection</th>
                <th>Actions</th>
            `;
        } else if (isHTWindow) {
            tableHeaderRow.innerHTML = `
                <th>ID & Date</th>
                <th>Part No & Heat Code</th>
                <th>Total Checked Qty</th>
                <th>Accepted Qty</th>
                <th>High Hardness (Rework)</th>
                <th>Low Hardness (Rework)</th>
                <th>Total Rework Qty</th>
                <th>Actions</th>
            `;
        } else {
            tableHeaderRow.innerHTML = `
                <th>ID & Date</th>
                <th>Part Number</th>
                <th>Production / Checked Qty</th>
                <th>Accepted Qty</th>
                <th>Rework Qty & Reasons</th>
                <th>Rejection Qty & Reasons</th>
                <th>Actions</th>
            `;
        }

        if (records.length === 0) {
            const colSpan = isHTWindow ? 8 : (isVendorWindow ? 7 : 7);
            tableBody.innerHTML = `
                <tr>
                    <td colspan="${colSpan}" style="text-align: center; padding: 40px; color: var(--text-muted);">
                        <i class="fa-solid fa-folder-open" style="font-size: 32px; margin-bottom: 10px; display: block;"></i>
                        No inspection records found matching your date range / filter.
                    </td>
                </tr>
            `;
            return;
        }

        records.forEach(r => {
            const tr = document.createElement('tr');

            if (isVendorWindow) {
                // Vendor Rejection Row
                const matDef = r.materialDefectReason || 'None';
                const procDef = r.processRejectionReason || 'None';
                const qtyVal = Number(r.rejectionQty || r.productionQty) || 0;

                tr.innerHTML = `
                    <td>
                        <strong style="color: #0f172a;">${r.date}</strong><br>
                        <small style="color: var(--text-muted);">${r.id}</small>
                    </td>
                    <td>
                        <strong style="color: var(--accent-purple); font-size: 0.95rem;">${r.vendor || 'Supplier A'}</strong>
                    </td>
                    <td>
                        <strong style="color: var(--accent-blue);">${r.partNo}</strong>
                    </td>
                    <td><strong style="color: var(--accent-red); font-size: 0.95rem;">${qtyVal} Pcs</strong></td>
                    <td><span style="color: var(--text-primary);">${matDef}</span></td>
                    <td><span style="color: var(--text-primary);">${procDef}</span></td>
                    <td>
                        <div style="display: flex; gap: 6px;">
                            <button class="btn btn-outline edit-btn" data-id="${r.id}" style="padding: 4px 8px; font-size: 0.75rem;" title="Edit Record">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                            <button class="btn btn-outline delete-btn" data-id="${r.id}" style="padding: 4px 8px; font-size: 0.75rem; color: var(--accent-red);" title="Delete Record">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
            } else if (isHTWindow) {
                // Heat Treatment Row
                const hhQty = Number(r.highHardnessQty) || 0;
                const lhQty = Number(r.lowHardnessQty) || 0;
                const totalRew = Number(r.reworkQty) || (hhQty + lhQty);

                const hhBadge = hhQty > 0 
                    ? `<strong style="color: var(--accent-amber);">${hhQty} Pcs</strong>` 
                    : `<span style="color: var(--text-muted);">0</span>`;

                const lhBadge = lhQty > 0 
                    ? `<strong style="color: var(--accent-blue);">${lhQty} Pcs</strong>` 
                    : `<span style="color: var(--text-muted);">0</span>`;

                const totalRewBadge = totalRew > 0 
                    ? `<strong style="color: #d97706; font-size: 0.95rem;">${totalRew} Pcs</strong>` 
                    : `<span style="color: var(--text-muted);">0</span>`;

                tr.innerHTML = `
                    <td>
                        <strong style="color: #0f172a;">${r.id}</strong><br>
                        <small style="color: var(--text-muted);">${r.date}</small>
                    </td>
                    <td>
                        <strong style="color: var(--accent-blue); font-size: 0.95rem;">${r.partNo}</strong><br>
                        <small style="color: var(--accent-purple); font-weight: 600;">Code: ${r.heatCode || 'HT-01'}</small>
                    </td>
                    <td><strong>${r.productionQty || 0}</strong> Pcs</td>
                    <td><strong style="color: var(--accent-green);">${r.acceptedQty || 0}</strong> Pcs</td>
                    <td>${hhBadge}</td>
                    <td>${lhBadge}</td>
                    <td>${totalRewBadge}</td>
                    <td>
                        <div style="display: flex; gap: 6px;">
                            <button class="btn btn-outline edit-btn" data-id="${r.id}" style="padding: 4px 8px; font-size: 0.75rem;" title="Edit Record">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                            <button class="btn btn-outline delete-btn" data-id="${r.id}" style="padding: 4px 8px; font-size: 0.75rem; color: var(--accent-red);" title="Delete Record">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
            } else {
                // General Inspection Row
                const reworkInfo = Number(r.reworkQty) > 0 
                    ? `<strong style="color: var(--accent-amber);">${r.reworkQty} Pcs</strong><br><small style="color: var(--text-secondary);">${r.reworkReason || 'Rework'}</small>`
                    : `<span style="color: var(--text-muted);">0</span>`;

                const rejectionInfo = Number(r.rejectionQty) > 0 
                    ? `<strong style="color: var(--accent-red);">${r.rejectionQty} Pcs</strong><br><small style="color: var(--text-secondary);">${r.rejectionReason || 'Rejection'}</small>`
                    : `<span style="color: var(--text-muted);">0</span>`;

                const heatCodeTag = r.heatCode ? `<br><small style="color: var(--accent-purple); font-weight: 600;">Code: ${r.heatCode}</small>` : '';

                tr.innerHTML = `
                    <td>
                        <strong style="color: #0f172a;">${r.id}</strong><br>
                        <small style="color: var(--text-muted);">${r.date}</small>
                    </td>
                    <td>
                        <strong style="color: var(--accent-blue); font-size: 0.95rem;">${r.partNo}</strong>${heatCodeTag}
                    </td>
                    <td><strong>${r.productionQty || 0}</strong> Pcs</td>
                    <td><strong style="color: var(--accent-green);">${r.acceptedQty || 0}</strong> Pcs</td>
                    <td>${reworkInfo}</td>
                    <td>${rejectionInfo}</td>
                    <td>
                        <div style="display: flex; gap: 6px;">
                            <button class="btn btn-outline edit-btn" data-id="${r.id}" style="padding: 4px 8px; font-size: 0.75rem;" title="Edit Record">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                            <button class="btn btn-outline delete-btn" data-id="${r.id}" style="padding: 4px 8px; font-size: 0.75rem; color: var(--accent-red);" title="Delete Record">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
            }

            tableBody.appendChild(tr);
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                openEditModal(id);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                if (confirm(`Are you sure you want to delete record ${id}?`)) {
                    dataStore.deleteRecord(id);
                    updateStageBadgeCounts();
                    renderDashboard();
                }
            });
        });
    }

    function setupEventListeners() {
        // Stage Tab Clicks
        document.querySelectorAll('.stage-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                document.querySelectorAll('.stage-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentStage = tab.getAttribute('data-stage');
                renderDashboard();
            });
        });

        // Stage Action Bar Buttons
        btnStageUploadExcel.addEventListener('click', () => {
            openUploadModalForStage(currentStage);
        });

        btnStageDownloadExcel.addEventListener('click', () => {
            const records = getFilteredRecords();
            const sName = currentStage === 'all' ? 'All_Stages' : (STAGES[currentStage] ? STAGES[currentStage].name : currentStage);
            QualityExporter.exportToExcel(records, sName);
        });

        btnStageManualEntry.addEventListener('click', () => {
            openAddModal(currentStage);
        });

        // Search Input
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value;
            renderDashboard();
        });

        // Date Inputs
        filterFromDate.addEventListener('change', (e) => {
            currentFromDate = e.target.value;
            renderDashboard();
        });
        filterFromDate.addEventListener('input', (e) => {
            currentFromDate = e.target.value;
            renderDashboard();
        });

        filterToDate.addEventListener('change', (e) => {
            currentToDate = e.target.value;
            renderDashboard();
        });
        filterToDate.addEventListener('input', (e) => {
            currentToDate = e.target.value;
            renderDashboard();
        });

        if (btnApplyDateFilter) {
            btnApplyDateFilter.addEventListener('click', () => {
                currentFromDate = filterFromDate.value;
                currentToDate = filterToDate.value;
                renderDashboard();
            });
        }

        // Reset Filters
        btnResetFilters.addEventListener('click', () => {
            searchInput.value = '';
            filterFromDate.value = '';
            filterToDate.value = '';
            currentSearch = '';
            currentFromDate = '';
            currentToDate = '';

            document.querySelectorAll('.stage-tab').forEach(t => t.classList.remove('active'));
            const allTab = document.querySelector('.stage-tab[data-stage="all"]');
            if (allTab) allTab.classList.add('active');
            currentStage = 'all';

            renderDashboard();
        });

        // Reset Data
        btnResetData.addEventListener('click', () => {
            if (confirm('Clear workspace data?')) {
                dataStore.resetToDefault();
                updateStageBadgeCounts();
                renderDashboard();
            }
        });

        // Print Report
        btnPrintReport.addEventListener('click', () => {
            const records = getFilteredRecords();
            const metrics = dataStore.getSummaryMetrics(records);
            const sName = currentStage === 'all' ? 'All Stages' : (STAGES[currentStage] ? STAGES[currentStage].name : currentStage);
            QualityExporter.printQualityReport(records, metrics, sName);
        });

        // Header Add Manual Entry Button
        btnOpenAddModal.addEventListener('click', () => {
            openAddModal(currentStage);
        });

        btnCloseModal.addEventListener('click', closeModal);
        btnCancelModal.addEventListener('click', closeModal);

        // Upload Modal Listeners
        btnCloseUploadModal.addEventListener('click', closeUploadModal);
        btnCancelUploadModal.addEventListener('click', closeUploadModal);

        btnSelectCSVFile.addEventListener('click', () => {
            csvFileInput.click();
        });

        csvFileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                selectedFileForImport = e.target.files[0];
                selectedFileName.textContent = `Selected: ${selectedFileForImport.name}`;
            }
        });

        btnDownloadTemplate.addEventListener('click', () => {
            const sKey = currentStage === 'all' ? 'inprocess' : currentStage;
            QualityExporter.downloadStageTemplateExcel(sKey);
        });

        btnProcessUpload.addEventListener('click', () => {
            if (!selectedFileForImport) {
                alert('Please select an Excel (.xlsx, .xls) or CSV file first.');
                return;
            }

            QualityExporter.parseExcelFile(selectedFileForImport, currentStage, (parsedRecords) => {
                if (parsedRecords && parsedRecords.length > 0) {
                    const count = dataStore.importRecords(parsedRecords);
                    alert(`Successfully imported ${count} inspection records!`);
                    closeUploadModal();
                    updateStageBadgeCounts();
                    renderDashboard();
                } else {
                    alert('No valid inspection records found in the uploaded file.');
                }
            });
        });

        // Auto calculate accepted Qty on form inputs
        const calculateAccepted = () => {
            const prod = Number(formProductionQty.value) || 0;
            const targetStageKey = currentStage === 'all' ? 'inprocess' : currentStage;
            const isHT = targetStageKey === 'heat_treatment';

            if (prod > 0) {
                if (isHT) {
                    const hh = Number(formHighHardnessQty.value) || 0;
                    const lh = Number(formLowHardnessQty.value) || 0;
                    formAcceptedQty.value = Math.max(0, prod - hh - lh);
                } else {
                    const rew = Number(formReworkQty.value) || 0;
                    const rej = Number(formRejectionQty.value) || 0;
                    formAcceptedQty.value = Math.max(0, prod - rew - rej);
                }
            }
        };

        formProductionQty.addEventListener('input', calculateAccepted);
        formHighHardnessQty.addEventListener('input', calculateAccepted);
        formLowHardnessQty.addEventListener('input', calculateAccepted);
        formReworkQty.addEventListener('input', calculateAccepted);
        formRejectionQty.addEventListener('input', calculateAccepted);

        // Form Submit
        recordForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const isEdit = formRecordId.value !== '';
            const targetStageKey = currentStage === 'all' ? 'inprocess' : currentStage;
            const isHT = targetStageKey === 'heat_treatment';
            const isVendor = targetStageKey === 'vendor_machining';

            let recordData = {};

            if (isVendor) {
                const rejQty = Number(formRejectionQty.value) || 0;
                const matReason = formMatDefectReason.value || 'None';
                const procReason = formProcRejectionReason.value || 'None';

                recordData = {
                    date: formDate.value || new Date().toISOString().slice(0, 7),
                    stage: 'vendor_machining',
                    stageLabel: 'Vendor Rejection',
                    partNo: formPartNo.value,
                    vendor: formVendor.value || 'Supplier A',
                    productionQty: rejQty,
                    acceptedQty: 0,
                    rejectionQty: rejQty,
                    rejectionReason: matReason !== 'None' ? matReason : procReason,
                    materialDefectReason: matReason,
                    processRejectionReason: procReason,
                    reworkQty: 0,
                    reworkReason: 'None'
                };
            } else if (isHT) {
                const highHardness = Number(formHighHardnessQty.value) || 0;
                const lowHardness = Number(formLowHardnessQty.value) || 0;
                const totalRework = highHardness + lowHardness;

                const reworkReasonsList = [];
                if (highHardness > 0) reworkReasonsList.push(`High Hardness: ${highHardness} Pcs`);
                if (lowHardness > 0) reworkReasonsList.push(`Low Hardness: ${lowHardness} Pcs`);

                recordData = {
                    date: formDate.value || new Date().toISOString().split('T')[0],
                    stage: 'heat_treatment',
                    stageLabel: 'Heat Treatment',
                    partNo: formPartNo.value,
                    heatCode: formHeatCode.value || 'HT-01',
                    productionQty: Number(formProductionQty.value) || 0,
                    acceptedQty: Number(formAcceptedQty.value) || 0,
                    highHardnessQty: highHardness,
                    lowHardnessQty: lowHardness,
                    reworkQty: totalRework,
                    reworkReason: reworkReasonsList.join(', ') || 'None',
                    rejectionQty: 0,
                    rejectionReason: 'None'
                };
            } else {
                recordData = {
                    date: formDate.value || new Date().toISOString().split('T')[0],
                    stage: targetStageKey,
                    stageLabel: STAGES[targetStageKey] ? STAGES[targetStageKey].name : targetStageKey,
                    partNo: formPartNo.value,
                    productionQty: Number(formProductionQty.value) || 0,
                    acceptedQty: Number(formAcceptedQty.value) || 0,
                    reworkQty: Number(formReworkQty.value) || 0,
                    reworkReason: formReworkReason.value || 'None',
                    rejectionQty: Number(formRejectionQty.value) || 0,
                    rejectionReason: formRejectionReason.value || 'None'
                };
            }

            if (isEdit) {
                dataStore.updateRecord(formRecordId.value, recordData);
            } else {
                dataStore.addRecord(recordData);
            }

            closeModal();
            updateStageBadgeCounts();
            renderDashboard();
        });
    }

    function openAddModal(stageKey = 'inprocess') {
        const sKey = stageKey === 'all' ? 'inprocess' : stageKey;
        const stageName = STAGES[sKey] ? STAGES[sKey].name : sKey;
        modalTitle.textContent = `Manual Data Entry - ${stageName}`;
        recordForm.reset();
        formRecordId.value = '';
        formDate.value = new Date().toISOString().split('T')[0];

        if (sKey === 'vendor_machining') {
            formVendorGroup.style.display = 'flex';
            formMatDefectGroup.style.display = 'flex';
            formProcRejectionGroup.style.display = 'flex';
            formStdRejectionGroup.style.display = 'flex';

            formHeatCodeGroup.style.display = 'none';
            formHighHardnessGroup.style.display = 'none';
            formLowHardnessGroup.style.display = 'none';
            formProdQtyGroup.style.display = 'none';
            formAcceptedGroup.style.display = 'none';
            formStdReworkGroup.style.display = 'none';
            formRejectionReasonGroup.style.display = 'none';
            formReworkReasonGroup.style.display = 'none';

            lblDate.textContent = 'Month / Date *';
            lblRejectionQty.textContent = 'Rejection Qty *';
        } else if (sKey === 'heat_treatment') {
            formVendorGroup.style.display = 'none';
            formMatDefectGroup.style.display = 'none';
            formProcRejectionGroup.style.display = 'none';

            formHeatCodeGroup.style.display = 'flex';
            formHighHardnessGroup.style.display = 'flex';
            formLowHardnessGroup.style.display = 'flex';
            formProdQtyGroup.style.display = 'flex';
            formAcceptedGroup.style.display = 'flex';

            formStdRejectionGroup.style.display = 'none';
            formStdReworkGroup.style.display = 'none';
            formRejectionReasonGroup.style.display = 'none';
            formReworkReasonGroup.style.display = 'none';

            lblDate.textContent = 'Date *';
            lblProductionQty.textContent = 'Total Checked Qty *';
        } else {
            formVendorGroup.style.display = 'none';
            formMatDefectGroup.style.display = 'none';
            formProcRejectionGroup.style.display = 'none';
            formHeatCodeGroup.style.display = 'none';
            formHighHardnessGroup.style.display = 'none';
            formLowHardnessGroup.style.display = 'none';

            formProdQtyGroup.style.display = 'flex';
            formAcceptedGroup.style.display = 'flex';
            formStdRejectionGroup.style.display = 'flex';
            formStdReworkGroup.style.display = 'flex';
            formRejectionReasonGroup.style.display = 'flex';
            formReworkReasonGroup.style.display = 'flex';

            lblDate.textContent = 'Date *';
            lblProductionQty.textContent = 'Production Qty *';
            lblRejectionQty.textContent = 'Rejection Qty (Scrap)';
        }

        recordModal.classList.add('active');
    }

    function openEditModal(id) {
        const record = dataStore.getAllRecords().find(r => r.id === id);
        if (!record) return;

        modalTitle.textContent = `Edit Entry ${record.id}`;
        formRecordId.value = record.id;
        formDate.value = record.date || new Date().toISOString().split('T')[0];
        formVendor.value = record.vendor || '';
        formPartNo.value = record.partNo || '';
        formHeatCode.value = record.heatCode || '';
        formProductionQty.value = record.productionQty || 0;
        formAcceptedQty.value = record.acceptedQty || 0;

        formHighHardnessQty.value = record.highHardnessQty || 0;
        formLowHardnessQty.value = record.lowHardnessQty || 0;

        formMatDefectReason.value = record.materialDefectReason || '';
        formProcRejectionReason.value = record.processRejectionReason || '';

        formReworkQty.value = record.reworkQty || 0;
        formReworkReason.value = record.reworkReason || '';
        formRejectionQty.value = record.rejectionQty || 0;
        formRejectionReason.value = record.rejectionReason || '';

        if (record.stage === 'vendor_machining') {
            formVendorGroup.style.display = 'flex';
            formMatDefectGroup.style.display = 'flex';
            formProcRejectionGroup.style.display = 'flex';
            formStdRejectionGroup.style.display = 'flex';

            formHeatCodeGroup.style.display = 'none';
            formHighHardnessGroup.style.display = 'none';
            formLowHardnessGroup.style.display = 'none';
            formProdQtyGroup.style.display = 'none';
            formAcceptedGroup.style.display = 'none';
            formStdReworkGroup.style.display = 'none';
            formRejectionReasonGroup.style.display = 'none';
            formReworkReasonGroup.style.display = 'none';

            lblDate.textContent = 'Month / Date *';
            lblRejectionQty.textContent = 'Rejection Qty *';
        } else if (record.stage === 'heat_treatment') {
            formVendorGroup.style.display = 'none';
            formMatDefectGroup.style.display = 'none';
            formProcRejectionGroup.style.display = 'none';

            formHeatCodeGroup.style.display = 'flex';
            formHighHardnessGroup.style.display = 'flex';
            formLowHardnessGroup.style.display = 'flex';
            formProdQtyGroup.style.display = 'flex';
            formAcceptedGroup.style.display = 'flex';

            formStdRejectionGroup.style.display = 'none';
            formStdReworkGroup.style.display = 'none';
            formRejectionReasonGroup.style.display = 'none';
            formReworkReasonGroup.style.display = 'none';

            lblDate.textContent = 'Date *';
            lblProductionQty.textContent = 'Total Checked Qty *';
        } else {
            formVendorGroup.style.display = 'none';
            formMatDefectGroup.style.display = 'none';
            formProcRejectionGroup.style.display = 'none';
            formHeatCodeGroup.style.display = 'none';
            formHighHardnessGroup.style.display = 'none';
            formLowHardnessGroup.style.display = 'none';

            formProdQtyGroup.style.display = 'flex';
            formAcceptedGroup.style.display = 'flex';
            formStdRejectionGroup.style.display = 'flex';
            formStdReworkGroup.style.display = 'flex';
            formRejectionReasonGroup.style.display = 'flex';
            formReworkReasonGroup.style.display = 'flex';

            lblDate.textContent = 'Date *';
            lblProductionQty.textContent = 'Production Qty *';
            lblRejectionQty.textContent = 'Rejection Qty (Scrap)';
        }

        recordModal.classList.add('active');
    }

    function openUploadModalForStage(stageKey) {
        const stageName = STAGES[stageKey] ? STAGES[stageKey].name : 'Quality Window';
        uploadModalTitle.textContent = `Upload Excel / CSV Sheet for ${stageName}`;

        if (stageKey === 'vendor_machining') {
            uploadModalDesc.innerHTML = `
                Upload an Excel spreadsheet (.xlsx, .xls) or CSV file for <strong>Vendor Rejection</strong>.<br>
                Header columns: <code>Month, Vendor Name, Part Number, Qty, Reason for Material Defect, Reason for Process Rejection</code>
            `;
        } else if (stageKey === 'heat_treatment') {
            uploadModalDesc.innerHTML = `
                Upload an Excel spreadsheet (.xlsx, .xls) or CSV file for <strong>Heat Treatment</strong>.<br>
                Header columns: <code>Date, Part No, Heat Code, Total Checked Qty, Accepted Qty, High Hardness, Low Hardness</code>
            `;
        } else {
            uploadModalDesc.innerHTML = `
                Upload an Excel spreadsheet (.xlsx, .xls) or CSV file for <strong>${stageName}</strong>.<br>
                Header columns: <code>Date, Part Number, Production Qty, Accepted Qty, Rework Qty, Reason for Rework, Rejection Qty, Reason for Rejection</code>
            `;
        }
        uploadModal.classList.add('active');
    }

    function closeModal() {
        recordModal.classList.remove('active');
    }

    function closeUploadModal() {
        uploadModal.classList.remove('active');
        selectedFileForImport = null;
        selectedFileName.textContent = '';
        csvFileInput.value = '';
    }

    init();
});
