// Enhanced MDR/XDR Pathogen Detection & Management System
class MDRXDRSystem {
    constructor() {
        this.currentModule = 'dashboard';
        this.patients = [
            {
                patientId: "P001", 
                name: "Vikas", 
                age: 65, 
                ward: "ICU", 
                riskScore: 22, 
                riskLevel: "High",
                resistanceType: "MDR",
                xdrRisk: "Medium"
            },
            {
                patientId: "P002", 
                name: "Ramlal", 
                age: 34, 
                ward: "General", 
                riskScore: 12, 
                riskLevel: "Medium",
                resistanceType: "None",
                xdrRisk: "Low"
            },
            {
                patientId: "P003", 
                name: "Aman", 
                age: 78, 
                ward: "Isolation", 
                riskScore: 28, 
                riskLevel: "Critical",
                resistanceType: "XDR",
                xdrRisk: "Critical"
            },
            {
                patientId: "P004", 
                name: "Shakira", 
                age: 52, 
                ward: "ICU", 
                riskScore: 26, 
                riskLevel: "Critical",
                resistanceType: "Pre-XDR",
                xdrRisk: "High"
            }
        ];

        this.tests = [
            {
                testId: "T001", 
                patientId: "P001", 
                status: "processing", 
                timeRemaining: 45, 
                result: null,
                resistanceProfile: null,
                startTime: Date.now() - (45 * 60 * 1000)
            },
            {
                testId: "T002", 
                patientId: "P003", 
                status: "completed", 
                result: "positive", 
                mdrDetected: true,
                xdrDetected: true,
                resistanceProfile: {
                    rifampicin: "Resistant",
                    isoniazid: "Resistant", 
                    fluoroquinolones: "Resistant",
                    injectables: "Resistant",
                    pyrazinamide: "Resistant"
                }
            },
            {
                testId: "T003", 
                patientId: "P004", 
                status: "completed", 
                result: "positive", 
                mdrDetected: true,
                xdrDetected: false,
                preXDR: true,
                resistanceProfile: {
                    rifampicin: "Resistant",
                    isoniazid: "Resistant", 
                    fluoroquinolones: "Resistant",
                    injectables: "Sensitive"
                }
            }
        ];

        this.alerts = [
            {
                alertId: "A001", 
                level: 5, 
                type: "XDR OUTBREAK ALERT", 
                patient: "P003", 
                timestamp: new Date(Date.now() - 2 * 60 * 1000),
                acknowledged: false,
                description: "Extensively Drug-Resistant TB detected - Immediate isolation required"
            },
            {
                alertId: "A002", 
                level: 4, 
                type: "Pre-XDR High Risk", 
                patient: "P004", 
                timestamp: new Date(Date.now() - 15 * 60 * 1000),
                acknowledged: false,
                description: "Pre-XDR case with high progression risk"
            },
            {
                alertId: "A003", 
                level: 3, 
                type: "High Risk Assessment", 
                patient: "P001", 
                timestamp: new Date(Date.now() - 30 * 60 * 1000),
                acknowledged: true,
                description: "Patient scored 22 - Enhanced monitoring required"
            }
        ];

        this.zones = [
            {zone: "Isolation Unit", infectionCount: 2, riskLevel: "xdr", xdrCases: 1},
            {zone: "ICU", infectionCount: 3, riskLevel: "high", xdrCases: 0},
            {zone: "General Ward", infectionCount: 1, riskLevel: "medium", xdrCases: 0},
            {zone: "Emergency", infectionCount: 0, riskLevel: "low", xdrCases: 0}
        ];

        this.hygieneData = [
            {department: "Isolation Unit", hygieneCompliance: 95, priority: "Critical"},
            {department: "ICU", hygieneCompliance: 85, priority: "High"},
            {department: "General Ward", hygieneCompliance: 92, priority: "Medium"},
            {department: "Emergency", hygieneCompliance: 78, priority: "Low"}
        ];

        // Reporting stats storage
        this.reportStats = { raByDate: {}, testsCompletedByDate: {}, alertsByDate: {} };
        this.currentReportMonth = new Date();

        this.riskFactors = {
            age: 0, immunity: 0, locality: 0, nutrition: 0,
            icuDays: 0, mdrHistory: 0, antibiotics: 0, sapsScore: 0
        };

        this.init();
        this.seedReportStatsFromExisting();
    }

    _fmtDate(d) {
        const dt = new Date(d);
        const y = dt.getFullYear();
        const m = `${(dt.getMonth()+1)}`.padStart(2,'0');
        const day = `${dt.getDate()}`.padStart(2,'0');
        return `${y}-${m}-${day}`;
    }

    _inc(obj, key) {
        obj[key] = (obj[key] || 0) + 1;
    }

    seedReportStatsFromExisting() {
        (this.alerts || []).forEach(a => {
            const k = this._fmtDate(a.timestamp || Date.now());
            this._inc(this.reportStats.alertsByDate, k);
        });
        (this.tests || []).forEach(t => {
            if (t.status === 'completed') {
                const k = this._fmtDate(Date.now());
                this._inc(this.reportStats.testsCompletedByDate, k);
            }
        });
    }

    recordRiskAssessment(date = new Date()) {
        const k = this._fmtDate(date);
        this._inc(this.reportStats.raByDate, k);
    }

    recordTestCompleted(date = new Date()) {
        const k = this._fmtDate(date);
        this._inc(this.reportStats.testsCompletedByDate, k);
    }

    recordAlert(date = new Date()) {
        const k = this._fmtDate(date);
        this._inc(this.reportStats.alertsByDate, k);
    }

    init() {
        this.setupEventListeners();
        this.updateTime();
        this.loadDashboard();
        this.startTimers();
        this.updateAlertCount();
        setInterval(() => this.updateTime(), 1000);
        setInterval(() => this.updateTests(), 5000);
        setInterval(() => this.checkXDRProgression(), 30000);
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const moduleId = e.currentTarget?.dataset?.module;
                if (moduleId) {
                    this.switchModule(moduleId);
                }
            });
        });

        // Patient search
        const searchInput = document.getElementById('patientSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterPatients(e.target.value);
            });
        }

        // Risk factors
        document.querySelectorAll('#risk-assessment select').forEach(select => {
            select.addEventListener('change', () => {
                this.updateRiskCalculation();
            });
        });

        // Alerts actions (acknowledge)
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-ack-alert]');
            if (btn) {
                const id = btn.getAttribute('data-ack-alert');
                this.acknowledgeAlert(id);
            }
        });
    }

    switchModule(moduleId) {
        if (!moduleId) return;
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const navBtn = document.querySelector(`[data-module="${moduleId}"]`);
        if (navBtn) navBtn.classList.add('active');

        // Update modules
        document.querySelectorAll('.module').forEach(module => {
            module.classList.remove('active');
        });
        const activeModule = document.getElementById(moduleId);
        if (activeModule) activeModule.classList.add('active');

        this.currentModule = moduleId;

        // Load module-specific content
        switch(moduleId) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'risk-assessment':
                this.loadRiskAssessment();
                break;
            case 'cbnaat':
                this.loadCBNAAT();
                break;
            case 'contact-tracing':
                this.loadContactTracing();
                break;
            case 'heat-map':
                this.loadHeatMap();
                break;
            case 'alerts':
                this.loadAlerts();
                break;
            case 'hygiene':
                this.loadHygiene();
                break;
            case 'reports':
                this.loadReports();
                break;
        }
    }

    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        const timeElement = document.getElementById('currentTime');
        if (timeElement) {
            timeElement.textContent = timeString;
        }
    }

    updateAlertCount() {
        const activeAlerts = this.alerts.filter(alert => !alert.acknowledged);
        const alertCount = document.querySelector('.alert-count');
        if (alertCount) {
            alertCount.textContent = activeAlerts.length;

            // Add pulsing animation for XDR alerts
            const hasXDRAlert = activeAlerts.some(alert => alert.type.includes('XDR'));
            alertCount.classList.toggle('pulsing', hasXDRAlert);
        }
    }

    loadDashboard() {
        this.initDashboardCharts();
        this.updateMetrics();
    }

    updateMetrics() {
        // Count XDR cases
        const xdrCases = this.patients.filter(p => p.resistanceType === 'XDR').length;
        const mdrCases = this.patients.filter(p => p.resistanceType === 'MDR' || p.resistanceType === 'Pre-XDR').length;
        const highRiskCases = this.patients.filter(p => p.riskLevel === 'High' || p.riskLevel === 'Critical').length;
        const activeTests = this.tests.filter(t => t.status === 'processing').length;

        // Update metric cards with current data
        const metricCards = document.querySelectorAll('.metric-value');
        if (metricCards.length >= 4) {
            metricCards[0].textContent = xdrCases; // XDR Cases
            metricCards[1].textContent = mdrCases; // MDR Cases  
            metricCards[2].textContent = highRiskCases; // High Risk
            metricCards[3].textContent = activeTests; // Active Tests
        }
    }

    initDashboardCharts() {
        const canvas = document.getElementById('riskDistributionChart');
        if (!canvas || typeof window === 'undefined' || typeof window.Chart === 'undefined') return;

        // Count patients by risk level
        const riskCounts = {
            'Low': this.patients.filter(p => p.riskLevel === 'Low').length,
            'Medium': this.patients.filter(p => p.riskLevel === 'Medium').length,
            'High': this.patients.filter(p => p.riskLevel === 'High').length,
            'Critical': this.patients.filter(p => p.riskLevel === 'Critical').length
        };

        if (this._riskChart) {
            try { this._riskChart.destroy(); } catch (_) {}
        }

        this._riskChart = new window.Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: Object.keys(riskCounts),
                datasets: [{
                    data: Object.values(riskCounts),
                    backgroundColor: ['#4CAF50', '#FF9800', '#F44336', '#9C27B0'],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    loadRiskAssessment() {
        this.loadPatientList();
        this.updateRiskCalculation();
    }

    loadPatientList() {
        const patientList = document.getElementById('patientList');
        if (!patientList) return;

        patientList.innerHTML = this.patients.map(patient => `
            <div class="patient-item ${patient.resistanceType === 'XDR' ? 'xdr-patient' : ''}" 
                 onclick="selectPatient('${patient.patientId}')">
                <div class="patient-info">
                    <strong>${patient.name}</strong>
                    <span>${patient.patientId} - ${patient.ward}</span>
                    ${patient.resistanceType === 'XDR' ? 
                        '<span class="xdr-badge">XDR</span>' : 
                        patient.resistanceType === 'Pre-XDR' ? 
                        '<span class="pre-xdr-badge">Pre-XDR</span>' : ''}
                </div>
                <div class="patient-risk risk-${patient.riskLevel.toLowerCase()}">
                    ${patient.riskScore}
                </div>
            </div>
        `).join('');
    }

    filterPatients(query) {
        const term = (query || '').toLowerCase().trim();
        const filtered = this.patients.filter(p =>
            p.patientId.toLowerCase().includes(term) || p.name.toLowerCase().includes(term)
        );
        const patientList = document.getElementById('patientList');
        if (!patientList) return;
        patientList.innerHTML = filtered.map(patient => `
            <div class="patient-item ${'${'}patient.resistanceType === 'XDR' ? 'xdr-patient' : ''}">
                <div class="patient-info">
                    <strong>${'${'}patient.name}</strong>
                    <span>${'${'}patient.patientId} - ${'${'}patient.ward}</span>
                    ${'${'}patient.resistanceType === 'XDR' ?
                        '<span class="xdr-badge">XDR</span>' :
                        patient.resistanceType === 'Pre-XDR' ?
                        '<span class="pre-xdr-badge">Pre-XDR</span>' : ''}
                </div>
                <div class="patient-risk risk-${'${'}patient.riskLevel.toLowerCase()}" onclick="selectPatient('${'${'}patient.patientId}')">
                    ${'${'}patient.riskScore}
                </div>
            </div>
        `).join('');
    }

    updateRiskCalculation() {
        const factors = {};
        document.querySelectorAll('#risk-assessment select').forEach(select => {
            factors[select.id] = parseInt(select.value) || 0;
        });

        // 14-factor weighted model normalized to 0-30
        const weights = {
            age: 0.05,
            immunity: 0.15,
            locality: 0.08,
            nutrition: 0.10,
            icuDays: 0.12,
            surgeryVisits: 0.06,
            antibioticEpisodes: 0.12,
            prevComorbidities: 0.08,
            currComorbidities: 0.08,
            hospitalStay: 0.06,
            ventilatorHistory: 0.05,
            catheterHistory: 0.05,
            sapsScore: 0.10,
            apacheScore: 0.10
        };
        const totalWeight = Object.values(weights).reduce((a,b)=>a+b,0);

        let normalized = 0;
        Object.entries(factors).forEach(([factor, value]) => {
            const w = weights[factor] || 0;
            normalized += w * (Math.min(3, Math.max(0, value)) / 3);
        });
        let totalScore = Math.round((normalized / totalWeight) * 30);

        // Determine risk level
        let riskLevel = 'Low';
        let riskClass = 'low';
        if (totalScore > 24) {
            riskLevel = 'Critical';
            riskClass = 'critical';
        } else if (totalScore > 16) {
            riskLevel = 'High';
            riskClass = 'high';
        } else if (totalScore > 8) {
            riskLevel = 'Medium';
            riskClass = 'medium';
        }

        // Check XDR progression risk
        const xdrRisk = this.calculateXDRRisk(factors, totalScore);

        // Update display
        const scoreValue = document.getElementById('scoreValue');
        const riskLevelElement = document.getElementById('riskLevel');
        const scoreCircle = document.querySelector('.score-circle');
        const xdrProgression = document.getElementById('xdrProgression');

        if (scoreValue) scoreValue.textContent = totalScore;
        if (riskLevelElement) {
            riskLevelElement.textContent = riskLevel + ' Risk';
            riskLevelElement.className = `risk-level ${riskClass}`;
        }
        if (scoreCircle) {
            scoreCircle.className = `score-circle ${riskClass}`;
        }

        // Show XDR progression warning
        if (xdrProgression) {
            if (xdrRisk === 'High' || xdrRisk === 'Critical') {
                xdrProgression.classList.remove('is-hidden');
                xdrProgression.innerHTML = `
                    <i class="fas fa-skull-crossbones"></i>
                    <span>HIGH XDR PROGRESSION RISK - Enhanced Monitoring Required</span>
                `;
            } else {
                xdrProgression.classList.add('is-hidden');
                xdrProgression.innerHTML = '';
            }
        }

        this.updateRiskRecommendations(riskLevel, xdrRisk, totalScore);
    }

    calculateXDRRisk(factors, totalScore) {
        // XDR progression risk factors
        let xdrScore = 0;

        // High risk factors for XDR progression
        if (factors.mdrHistory >= 2) xdrScore += 3; // Previous MDR/XDR
        if (factors.antibioticEpisodes >= 2) xdrScore += 2; // Frequent antibiotic episodes
        if (factors.immunity >= 2) xdrScore += 2; // Immunocompromised
        if (factors.locality >= 2) xdrScore += 1; // High endemic area
        if (factors.ventilatorHistory >= 1) xdrScore += 1;
        if (factors.catheterHistory >= 1) xdrScore += 1;
        if (totalScore >= 20) xdrScore += 2; // Overall high risk

        if (xdrScore >= 6) return 'Critical';
        if (xdrScore >= 4) return 'High';
        if (xdrScore >= 2) return 'Medium';
        return 'Low';
    }

    updateRiskRecommendations(riskLevel, xdrRisk, score) {
        const recommendations = document.getElementById('riskRecommendations');
        if (!recommendations) return;

        let content = '<h4>Recommendations:</h4><ul>';

        // Standard recommendations based on risk level
        switch(riskLevel) {
            case 'Critical':
                content += '<li>🚨 Immediate isolation in negative pressure room</li>';
                content += '<li>🧪 Emergency CBNAAT testing within 2 hours</li>';
                content += '<li>📞 Notify infection control team immediately</li>';
                content += '<li>👥 Initiate comprehensive contact tracing</li>';
                break;
            case 'High':
                content += '<li>⚠️ Enhanced monitoring and isolation precautions</li>';
                content += '<li>🧪 Priority CBNAAT testing within 4 hours</li>';
                content += '<li>📋 Document all contacts in past 48 hours</li>';
                break;
            case 'Medium':
                content += '<li>📊 Regular monitoring and assessment</li>';
                content += '<li>🧪 CBNAAT testing if symptoms develop</li>';
                content += '<li>🏥 Consider isolation if clinical suspicion</li>';
                break;
            default:
                content += '<li>📝 Standard monitoring protocols</li>';
                content += '<li>📅 Reassess if condition changes</li>';
        }

        // XDR-specific recommendations
        if (xdrRisk === 'High' || xdrRisk === 'Critical') {
            content += '<li class="xdr-recommendation">💀 <strong>XDR Risk:</strong> Specialized infectious disease consultation</li>';
            content += '<li class="xdr-recommendation">🧬 Extended drug susceptibility testing required</li>';
            content += '<li class="xdr-recommendation">🔒 Maximum containment protocols</li>';
            content += '<li class="xdr-recommendation">📈 Weekly XDR progression monitoring</li>';
        }

        content += '</ul>';
        recommendations.innerHTML = content;
    }

    loadCBNAAT() {
        this.updateTestsGrid();
        this.startTestTimers();
    }

    updateTestsGrid() {
        const testsGrid = document.getElementById('testsGrid');
        if (!testsGrid) return;

        testsGrid.innerHTML = this.tests.map(test => {
            const patient = this.patients.find(p => p.patientId === test.patientId);
            let cardClass = 'test-card';
            let statusIcon = '';
            let statusText = '';
            let progressBar = '';

            if (test.status === 'processing') {
                cardClass += ' processing';
                statusIcon = '<i class="fas fa-spinner fa-spin"></i>';
                statusText = `Processing... ${test.timeRemaining} min remaining`;
                const progress = ((90 - test.timeRemaining) / 90) * 100;
                progressBar = `
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                `;
            } else if (test.status === 'completed') {
                if (test.xdrDetected) {
                    cardClass += ' xdr-positive';
                    statusIcon = '<i class="fas fa-skull-crossbones"></i>';
                    statusText = 'XDR DETECTED';
                } else if (test.mdrDetected) {
                    cardClass += ' positive';
                    statusIcon = '<i class="fas fa-virus"></i>';
                    statusText = test.preXDR ? 'Pre-XDR DETECTED' : 'MDR DETECTED';
                } else {
                    cardClass += ' completed';
                    statusIcon = '<i class="fas fa-check-circle"></i>';
                    statusText = 'Negative';
                }
            }

            return `
                <div class="${cardClass}">
                    <div class="test-header">
                        <h4>${test.testId}</h4>
                        <span class="test-status">${statusIcon} ${statusText}</span>
                    </div>
                    <div class="test-patient">
                        <strong>${patient ? patient.name : 'Unknown'}</strong>
                        <span>${test.patientId} - ${patient ? patient.ward : 'N/A'}</span>
                    </div>
                    ${progressBar}
                    ${test.resistanceProfile ? this.renderResistanceProfile(test.resistanceProfile, test.xdrDetected) : ''}
                    <div class="test-actions">
                        <button class="btn-small" onclick="viewTestDetails('${test.testId}')">
                            <i class="fas fa-eye"></i> Details
                        </button>
                        ${test.status === 'completed' && (test.mdrDetected || test.xdrDetected) ? 
                            '<button class="btn-small btn-danger" onclick="initiateOutbreakProtocol()"><i class="fas fa-exclamation-triangle"></i> Protocol</button>' 
                            : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    renderResistanceProfile(profile, isXDR) {
        const title = isXDR ? 'XDR Profile' : 'Resistance Profile';
        const titleClass = isXDR ? 'xdr-profile' : 'resistance-profile';

        return `
            <div class="${titleClass}">
                <h5>${title}:</h5>
                <div class="resistance-grid">
                    ${Object.entries(profile).map(([drug, status]) => `
                        <div class="resistance-item ${status.toLowerCase()}">
                            <span class="drug-name">${drug}</span>
                            <span class="resistance-status">${status}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    startTestTimers() {
        this.tests.forEach(test => {
            if (test.status === 'processing') {
                setInterval(() => {
                    test.timeRemaining = Math.max(0, test.timeRemaining - 1);
                    if (test.timeRemaining === 0) {
                        this.completeTest(test.testId);
                    }
                }, 60000); // Update every minute
            }
        });
    }

    completeTest(testId) {
        const test = this.tests.find(t => t.testId === testId);
        if (!test) return;

        test.status = 'completed';

        // Simulate results
        const outcomes = ['negative', 'positive'];
        const result = outcomes[Math.floor(Math.random() * outcomes.length)];
        test.result = result;

        if (result === 'positive') {
            // Determine if MDR/XDR
            const random = Math.random();
            if (random < 0.15) { // 15% chance of XDR
                test.xdrDetected = true;
                test.mdrDetected = true;
                test.resistanceProfile = {
                    rifampicin: "Resistant",
                    isoniazid: "Resistant",
                    fluoroquinolones: "Resistant", 
                    injectables: "Resistant"
                };
                this.triggerXDRAlert(test.patientId);
            } else if (random < 0.4) { // 25% chance of MDR
                test.mdrDetected = true;
                test.resistanceProfile = {
                    rifampicin: "Resistant",
                    isoniazid: "Resistant"
                };
                this.triggerMDRAlert(test.patientId);
            }
        }

        this.updateTestsGrid();
        this.recordTestCompleted(new Date());
        if (this.currentModule === 'reports') this.loadReports();
    }

    triggerXDRAlert(patientId) {
        const alert = {
            alertId: `A${Date.now()}`,
            level: 5,
            type: "XDR OUTBREAK ALERT",
            patient: patientId,
            timestamp: new Date(),
            acknowledged: false,
            description: "Extensively Drug-Resistant TB confirmed - Immediate containment required"
        };

        this.alerts.unshift(alert);
        this.updateAlertCount();
        this.recordAlert(alert.timestamp);

        // Trigger visual and audio alerts
        this.showNotification(alert, true);
    }

    triggerMDRAlert(patientId) {
        const alert = {
            alertId: `A${Date.now()}`,
            level: 4,
            type: "MDR Detection Alert",
            patient: patientId,
            timestamp: new Date(),
            acknowledged: false,
            description: "Multi-Drug Resistant TB confirmed - Enhanced isolation required"
        };

        this.alerts.unshift(alert);
        this.updateAlertCount();
        this.recordAlert(alert.timestamp);
        this.showNotification(alert, false);
    }

    showNotification(alert, isXDR) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${isXDR ? 'xdr-notification' : 'mdr-notification'}`;
        notification.innerHTML = `
            <div class="notification-icon">
                ${isXDR ? '<i class="fas fa-skull-crossbones"></i>' : '<i class="fas fa-virus"></i>'}
            </div>
            <div class="notification-content">
                <strong>${alert.type}</strong>
                <p>${alert.description}</p>
                <small>Patient: ${alert.patient}</small>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;

        document.body.appendChild(notification);

        // Auto remove after 10 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 10000);

        // Play alert sound (if available)
        if (isXDR) {
            this.playAlertSound('critical');
        } else {
            this.playAlertSound('high');
        }
    }

    playAlertSound(level) {
        // Create audio context for alert sounds
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            if (level === 'critical') {
                // High-pitched urgent beeping for XDR
                oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.2);

                // Repeat beep
                setTimeout(() => {
                    const osc2 = audioContext.createOscillator();
                    const gain2 = audioContext.createGain();
                    osc2.connect(gain2);
                    gain2.connect(audioContext.destination);
                    osc2.frequency.setValueAtTime(1000, audioContext.currentTime);
                    gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
                    osc2.start();
                    osc2.stop(audioContext.currentTime + 0.2);
                }, 300);
            } else {
                // Lower pitch for regular alerts
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.5);
            }
        } catch (error) {
            console.log('Audio not supported');
        }
    }

    checkXDRProgression() {
        // Monitor patients for XDR progression
        this.patients.forEach(patient => {
            if (patient.resistanceType === 'Pre-XDR' || patient.resistanceType === 'MDR') {
                const progressionRisk = this.assessXDRProgression(patient);
                if (progressionRisk === 'High') {
                    this.createProgressionAlert(patient);
                }
            }
        });
    }

    assessXDRProgression(patient) {
        // Assess risk of MDR progressing to XDR
        let riskScore = 0;

        if (patient.riskScore >= 20) riskScore += 2;
        if (patient.ward === 'ICU') riskScore += 1;
        if (patient.age >= 65) riskScore += 1;
        if (patient.resistanceType === 'Pre-XDR') riskScore += 3;

        return riskScore >= 4 ? 'High' : riskScore >= 2 ? 'Medium' : 'Low';
    }

    createProgressionAlert(patient) {
        const existingAlert = this.alerts.find(a => 
            a.patient === patient.patientId && 
            a.type.includes('Progression') && 
            !a.acknowledged
        );

        if (existingAlert) return; // Don't duplicate alerts

        const alert = {
            alertId: `A${Date.now()}`,
            level: 4,
            type: "XDR Progression Risk",
            patient: patient.patientId,
            timestamp: new Date(),
            acknowledged: false,
            description: `Patient ${patient.name} showing high risk for XDR progression`
        };

        this.alerts.unshift(alert);
        this.updateAlertCount();
    }

    // Additional module loading methods
    loadContactTracing() {
        const container = document.getElementById('contactNetwork');
        const list = document.getElementById('contactList');
        if (!container || !list) return;

        // Simple contact inference: patients in same ward considered contacts
        const contacts = [];
        this.patients.forEach(p => {
            const group = this.patients.filter(o => o.ward === p.ward && o.patientId !== p.patientId);
            contacts.push({ id: p.patientId, name: p.name, ward: p.ward, contacts: group.map(g=>g.patientId)});
        });

        list.innerHTML = contacts.map(c => `
            <div class="alert-item ${c.contacts.length >= 2 ? 'critical-alert' : c.contacts.length === 1 ? 'xdr-alert' : ''}">
                <i class="fas fa-project-diagram"></i>
                <div class="alert-content">
                    <strong>${c.name} (${c.id})</strong>
                    <p>Ward: ${c.ward} • Contacts: ${c.contacts.join(', ') || 'None'}</p>
                    <small>${c.contacts.length} close contact(s) inferred</small>
                </div>
            </div>
        `).join('');
    }

    loadHeatMap() {
        const grid = document.getElementById('heatMapGrid');
        if (!grid) return;
        grid.innerHTML = this.zones.map(z => `
            <div class="zone-item ${z.riskLevel === 'xdr' ? 'xdr-zone' : z.riskLevel+'-zone'}">
                <span class="zone-name">${z.zone}</span>
                <span class="zone-status">${z.riskLevel.toUpperCase()}${z.xdrCases ? ' • XDR: '+z.xdrCases : ''}</span>
            </div>
        `).join('');
    }

    getZoneRiskAtHour(z, hour) {
        if (z.zone.includes('Isolation')) return hour>=12 && hour<=18 ? 'xdr' : 'high';
        if (z.zone.includes('ICU')) return hour>=10 && hour<=16 ? 'high' : 'medium';
        if (z.zone.includes('General')) return hour>=14 && hour<=20 ? 'medium' : 'low';
        return 'low';
    }

    loadAlerts() {
        const container = document.getElementById('alertsList');
        if (!container) return;
        container.innerHTML = this.alerts.map(a => `
            <div class="alert-item ${a.level >= 5 ? 'xdr-alert' : a.level >= 4 ? 'critical-alert' : ''}">
                <i class="${a.level >= 5 ? 'fas fa-skull-crossbones' : 'fas fa-exclamation-circle'}"></i>
                <div class="alert-content">
                    <strong>${a.type}</strong>
                    <p>${a.description}</p>
                    <small>${new Date(a.timestamp).toLocaleString()} • Patient ${a.patient}</small>
                </div>
                <button class="btn-small" data-ack-alert="${a.alertId}">${a.acknowledged ? 'Acked' : 'Acknowledge'}</button>
            </div>
        `).join('');
    }

    acknowledgeAlert(id) {
        const alert = this.alerts.find(a => a.alertId === id);
        if (alert) {
            alert.acknowledged = true;
            this.updateAlertCount();
            if (this.currentModule === 'alerts') this.loadAlerts();
        }
    }

    escalateOverdueAlerts() {
        const now = Date.now();
        this.alerts.forEach(a => {
            if (!a.acknowledged && (now - new Date(a.timestamp).getTime()) > 30*60*1000) {
                a.level = Math.min(5, a.level + 1);
                if (!a.description.includes('Escalated')) {
                    a.description += ' (Escalated due to no acknowledgement)';
                }
            }
        });
        if (this.currentModule === 'alerts') this.loadAlerts();
        this.updateAlertCount();
    }

    loadHygiene() {
        const body = document.getElementById('hygieneTableBody');
        if (!body) return;
        body.innerHTML = this.hygieneData.map(h => `
            <tr>
                <td>${h.department}</td>
                <td>${h.hygieneCompliance}%</td>
                <td>${h.priority}</td>
            </tr>
        `).join('');
    }

    loadReports() {
        const monthDateInput = document.getElementById('reportDate');
        const prevBtn = document.getElementById('repPrevBtn');
        const nextBtn = document.getElementById('repNextBtn');
        const label = document.getElementById('repMonthLabel');
        const grid = document.getElementById('reportsCalendar');
        if (!grid || !label) return;

        let base = this.currentReportMonth;
        if (monthDateInput && monthDateInput.value) {
            const d = new Date(monthDateInput.value);
            if (!isNaN(d)) base = d;
        }
        this.currentReportMonth = new Date(base.getFullYear(), base.getMonth(), 1);

        const year = this.currentReportMonth.getFullYear();
        const month = this.currentReportMonth.getMonth();
        const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        label.textContent = `${monthNames[month]} ${year}`;

        const firstDay = new Date(year, month, 1);
        const startDay = firstDay.getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const prevMonthDays = new Date(year, month, 0).getDate();

        const cells = [];
        for (let i = startDay - 1; i >= 0; i--) {
            const day = prevMonthDays - i;
            cells.push({ outside: true, date: new Date(year, month - 1, day) });
        }
        for (let d = 1; d <= daysInMonth; d++) {
            cells.push({ outside: false, date: new Date(year, month, d) });
        }
        while (cells.length % 7 !== 0 || cells.length < 42) {
            const nextIndex = cells.length - (startDay + daysInMonth);
            cells.push({ outside: true, date: new Date(year, month + 1, nextIndex + 1) });
        }

        grid.innerHTML = cells.map(c => {
            const key = this._fmtDate(c.date);
            const ra = this.reportStats.raByDate[key] || 0;
            const tests = this.reportStats.testsCompletedByDate[key] || 0;
            const alerts = this.reportStats.alertsByDate[key] || 0;
            return `
              <div class="cal-day ${c.outside ? 'outside' : ''}" title="${key}">
                <div class="cal-date">${c.date.getDate()}</div>
                <div class="cal-metrics">
                  ${ra ? `<div class=\"badge ra\"><i class=\"fas fa-clipboard-list\"></i> ${ra} RA</div>` : ''}
                  ${tests ? `<div class=\"badge tests\"><i class=\"fas fa-vial\"></i> ${tests} Tests</div>` : ''}
                  ${alerts ? `<div class=\"badge alerts\"><i class=\"fas fa-bell\"></i> ${alerts} Alerts</div>` : ''}
                </div>
              </div>`;
        }).join('');

        if (prevBtn) prevBtn.onclick = () => {
            this.currentReportMonth = new Date(year, month - 1, 1);
            if (monthDateInput) monthDateInput.value = `${this.currentReportMonth.getFullYear()}-${String(this.currentReportMonth.getMonth()+1).padStart(2,'0')}-01`;
            this.loadReports();
        };
        if (nextBtn) nextBtn.onclick = () => {
            this.currentReportMonth = new Date(year, month + 1, 1);
            if (monthDateInput) monthDateInput.value = `${this.currentReportMonth.getFullYear()}-${String(this.currentReportMonth.getMonth()+1).padStart(2,'0')}-01`;
            this.loadReports();
        };

        const monthKeyPrefix = `${year}-${String(month+1).padStart(2,'0')}-`;
        const sum = (obj) => Object.entries(obj).reduce((acc,[k,v]) => acc + (k.startsWith(monthKeyPrefix) ? v : 0), 0);
        const raCountEl = document.getElementById('raCount');
        const cbCountEl = document.getElementById('cbnaatCount');
        const mdrDetectedEl = document.getElementById('mdrDetected');
        const hygieneAvgEl = document.getElementById('hygieneAvg');
        if (raCountEl) raCountEl.textContent = sum(this.reportStats.raByDate);
        if (cbCountEl) cbCountEl.textContent = sum(this.reportStats.testsCompletedByDate);
        if (mdrDetectedEl) mdrDetectedEl.textContent = this.patients.filter(p => p.resistanceType === 'MDR' || p.resistanceType === 'Pre-XDR').length;
        if (hygieneAvgEl) hygieneAvgEl.textContent = `${Math.round(this.hygieneData.reduce((a,b)=>a+b.hygieneCompliance,0)/this.hygieneData.length)}%`;
    }

    updateTests() {
        // Update test timers and status
        this.tests.forEach(test => {
            if (test.status === 'processing' && test.timeRemaining > 0) {
                test.timeRemaining = Math.max(0, test.timeRemaining - 1);
            }
        });

        if (this.currentModule === 'cbnaat') {
            this.updateTestsGrid();
        }
    }

    startTimers() {
        // Start various system timers
        setInterval(() => this.updateTests(), 60000); // Update every minute
    }
}

// Global functions for UI interactions
function calculateRisk() {
    window.mdrSystem.updateRiskCalculation();
    window.mdrSystem.recordRiskAssessment(new Date());
    if (window.mdrSystem.currentModule === 'reports') window.mdrSystem.loadReports();
}

function selectPatient(patientId) {
    const patient = window.mdrSystem.patients.find(p => p.patientId === patientId);
    if (patient) {
        document.getElementById('patientSearch').value = `${patient.name} (${patient.patientId})`;
        // Pre-fill some risk factors based on patient data
        document.getElementById('age').value = patient.age >= 65 ? 2 : patient.age >= 45 ? 1 : 0;
        window.mdrSystem.updateRiskCalculation();
    }
}

function startNewTest() {
    const patientId = prompt('Enter Patient ID for new CBNAAT test:');
    if (patientId) {
        const newTest = {
            testId: `T${Date.now()}`,
            patientId: patientId,
            status: 'processing',
            timeRemaining: 90,
            result: null,
            startTime: Date.now()
        };

        window.mdrSystem.tests.push(newTest);
        window.mdrSystem.updateTestsGrid();
        alert(`New CBNAAT test ${newTest.testId} started for patient ${patientId}`);
    }
}

function refreshTests() {
    window.mdrSystem.updateTestsGrid();
}

function viewTestDetails(testId) {
    const test = window.mdrSystem.tests.find(t => t.testId === testId);
    if (test) {
        alert(`Test Details:\n\nTest ID: ${test.testId}\nPatient: ${test.patientId}\nStatus: ${test.status}\nResult: ${test.result || 'Pending'}`);
    }
}

function initiateOutbreakProtocol() {
    alert('🚨 OUTBREAK PROTOCOL INITIATED\n\n1. Immediate facility lockdown\n2. Contact tracing activated\n3. All staff notified\n4. External health authorities contacted\n5. Enhanced PPE protocols in effect');
}

// Initialize system when page loads or immediately if DOM already loaded
if (typeof window !== 'undefined') {
    // Expose class and helpers to global scope for UI event handlers
    window.MDRXDRSystem = MDRXDRSystem;
    window.calculateRisk = calculateRisk;
    window.selectPatient = selectPatient;
    window.startNewTest = startNewTest;
    window.refreshTests = refreshTests;
    window.viewTestDetails = viewTestDetails;
    window.initiateOutbreakProtocol = initiateOutbreakProtocol;
    window.acknowledgeAlert = (id) => window.mdrSystem.acknowledgeAlert(id);
    window.generateReport = () => window.mdrSystem.loadReports();
    window.exportPDF = () => window.print();

    const init = () => {
        if (!window.mdrSystem) {
            window.mdrSystem = new MDRXDRSystem();
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
}
