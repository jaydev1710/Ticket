'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { settingsService } from '../../lib/firebase-services';
import * as XLSX from 'xlsx';

export default function SettingsPage() {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settingsId, setSettingsId] = useState<string | null>(null);
  const [backupLoading, setBackupLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setMobileSidebarOpen(false);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const menuItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/companies', icon: '🏢', label: 'Companies' },
    { path: '/devices', icon: '💻', label: 'Devices' },
    { path: '/tickets', icon: '🎫', label: 'Tickets' },
    { path: '/reports', icon: '📈', label: 'Reports' },
    { path: '/settings', icon: '⚙️', label: 'Settings' },
  ];

  const [settings, setSettings] = useState({
    companyName: 'IT Asset Management System',
    companyEmail: 'admin@itasset.com',
    companyPhone: '+91 98765 43210',
    companyAddress: '123 Business Park, Andheri East, Mumbai - 400093',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY',
    currency: 'INR',
    language: 'English',
    emailNotifications: true,
    whatsappNotifications: true,
    smsNotifications: false,
    ticketCreated: true,
    ticketAssigned: true,
    ticketResolved: true,
    amcExpiryReminder: true,
    warrantyExpiryReminder: true,
    dailyDigest: false,
    autoTicketId: true,
    ticketIdPrefix: 'TKT',
    defaultPriority: 'medium',
    allowReopen: true,
    reopenDays: '7',
    requireSolution: true,
    autoAssign: false,
    twoFactorAuth: false,
    sessionTimeout: '30',
    passwordExpiry: '90',
    maxLoginAttempts: '5',
    ipWhitelisting: false,
    sslEnabled: true,
    autoBackup: true,
    backupFrequency: 'daily',
    backupTime: '02:00',
    retentionDays: '30',
    lastBackup: new Date().toLocaleString(),
    whatsappBusinessApi: false,
    whatsappPhoneNumber: '',
    googleCalendar: false,
    slackIntegration: false,
    apiAccess: true,
    apiKey: '',
    smtpServer: 'smtp.gmail.com',
    smtpPort: '587',
    smtpUsername: 'notifications@itasset.com',
    smtpPassword: '********',
    fromEmail: 'support@itasset.com',
  });

  // Load settings from Firebase on component mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await settingsService.getAll();
      
      if (data && data.length > 0) {
        // Get the first settings document
        const settingsDoc = data[0] as any;
        setSettingsId(settingsDoc.documentId);
        setSettings({
          companyName: settingsDoc.companyName || settings.companyName,
          companyEmail: settingsDoc.companyEmail || settings.companyEmail,
          companyPhone: settingsDoc.companyPhone || settings.companyPhone,
          companyAddress: settingsDoc.companyAddress || settings.companyAddress,
          timezone: settingsDoc.timezone || settings.timezone,
          dateFormat: settingsDoc.dateFormat || settings.dateFormat,
          currency: settingsDoc.currency || settings.currency,
          language: settingsDoc.language || settings.language,
          emailNotifications: settingsDoc.emailNotifications ?? settings.emailNotifications,
          whatsappNotifications: settingsDoc.whatsappNotifications ?? settings.whatsappNotifications,
          smsNotifications: settingsDoc.smsNotifications ?? settings.smsNotifications,
          ticketCreated: settingsDoc.ticketCreated ?? settings.ticketCreated,
          ticketAssigned: settingsDoc.ticketAssigned ?? settings.ticketAssigned,
          ticketResolved: settingsDoc.ticketResolved ?? settings.ticketResolved,
          amcExpiryReminder: settingsDoc.amcExpiryReminder ?? settings.amcExpiryReminder,
          warrantyExpiryReminder: settingsDoc.warrantyExpiryReminder ?? settings.warrantyExpiryReminder,
          dailyDigest: settingsDoc.dailyDigest ?? settings.dailyDigest,
          autoTicketId: settingsDoc.autoTicketId ?? settings.autoTicketId,
          ticketIdPrefix: settingsDoc.ticketIdPrefix || settings.ticketIdPrefix,
          defaultPriority: settingsDoc.defaultPriority || settings.defaultPriority,
          allowReopen: settingsDoc.allowReopen ?? settings.allowReopen,
          reopenDays: settingsDoc.reopenDays || settings.reopenDays,
          requireSolution: settingsDoc.requireSolution ?? settings.requireSolution,
          autoAssign: settingsDoc.autoAssign ?? settings.autoAssign,
          twoFactorAuth: settingsDoc.twoFactorAuth ?? settings.twoFactorAuth,
          sessionTimeout: settingsDoc.sessionTimeout || settings.sessionTimeout,
          passwordExpiry: settingsDoc.passwordExpiry || settings.passwordExpiry,
          maxLoginAttempts: settingsDoc.maxLoginAttempts || settings.maxLoginAttempts,
          ipWhitelisting: settingsDoc.ipWhitelisting ?? settings.ipWhitelisting,
          sslEnabled: settingsDoc.sslEnabled ?? settings.sslEnabled,
          autoBackup: settingsDoc.autoBackup ?? settings.autoBackup,
          backupFrequency: settingsDoc.backupFrequency || settings.backupFrequency,
          backupTime: settingsDoc.backupTime || settings.backupTime,
          retentionDays: settingsDoc.retentionDays || settings.retentionDays,
          lastBackup: settingsDoc.lastBackup || settings.lastBackup,
          whatsappBusinessApi: settingsDoc.whatsappBusinessApi ?? settings.whatsappBusinessApi,
          whatsappPhoneNumber: settingsDoc.whatsappPhoneNumber || settings.whatsappPhoneNumber,
          googleCalendar: settingsDoc.googleCalendar ?? settings.googleCalendar,
          slackIntegration: settingsDoc.slackIntegration ?? settings.slackIntegration,
          apiAccess: settingsDoc.apiAccess ?? settings.apiAccess,
          apiKey: settingsDoc.apiKey || '',
          smtpServer: settingsDoc.smtpServer || settings.smtpServer,
          smtpPort: settingsDoc.smtpPort || settings.smtpPort,
          smtpUsername: settingsDoc.smtpUsername || settings.smtpUsername,
          smtpPassword: settingsDoc.smtpPassword || settings.smtpPassword,
          fromEmail: settingsDoc.fromEmail || settings.fromEmail,
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      
      const settingsData = {
        ...settings,
        updatedAt: new Date().toISOString(),
        updatedBy: 'Admin'
      };
      
      if (settingsId) {
        // Update existing settings
        await settingsService.update(settingsId, settingsData);
      } else {
        // Create new settings
        const result = await settingsService.add(settingsData);
        setSettingsId(result.id);
      }
      
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  // Backup Now Function
  const handleBackupNow = async () => {
    try {
      setBackupLoading(true);
      
      // Create backup data object with all settings
      const backupData = {
        settings: settings,
        backupDate: new Date().toISOString(),
        backupType: 'manual',
        version: '1.0.0',
        timestamp: Date.now(),
        systemInfo: {
          browser: navigator.userAgent,
          screenSize: `${window.innerWidth}x${window.innerHeight}`,
          timestamp: new Date().toISOString()
        }
      };
      
      // Save backup to localStorage
      const backups = JSON.parse(localStorage.getItem('system_backups') || '[]');
      backups.unshift(backupData);
      // Keep only last 10 backups
      if (backups.length > 10) backups.pop();
      localStorage.setItem('system_backups', JSON.stringify(backups));
      localStorage.setItem('latest_backup', JSON.stringify(backupData));
      
      // Update last backup timestamp
      const currentTime = new Date().toLocaleString();
      handleChange('lastBackup', currentTime);
      
      // Save to Firebase
      if (settingsId) {
        await settingsService.update(settingsId, { lastBackup: currentTime });
      }
      
      alert('✅ Backup completed successfully!');
    } catch (error) {
      console.error('Error creating backup:', error);
      alert('❌ Failed to create backup. Please try again.');
    } finally {
      setBackupLoading(false);
    }
  };

  // Download Backup Function
  const handleDownloadBackup = () => {
    try {
      setDownloadLoading(true);
      
      // Create comprehensive backup data
      const backupData = {
        exportDate: new Date().toISOString(),
        exportType: 'full_backup',
        version: '1.0.0',
        timestamp: Date.now(),
        settings: settings,
        metadata: {
          exportedBy: 'Admin',
          exportTime: new Date().toLocaleString(),
          totalSettings: Object.keys(settings).length,
          appVersion: '1.0.0'
        }
      };
      
      // Convert to JSON string with pretty formatting
      const jsonData = JSON.stringify(backupData, null, 2);
      
      // Create blob with proper MIME type
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      // Create download link
      const link = document.createElement('a');
      const date = new Date();
      const filename = `system_backup_${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}_${date.getHours().toString().padStart(2, '0')}-${date.getMinutes().toString().padStart(2, '0')}.json`;
      
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      URL.revokeObjectURL(url);
      
      alert(`✅ Backup file "${filename}" downloaded successfully!`);
    } catch (error) {
      console.error('Error downloading backup:', error);
      alert('❌ Failed to download backup. Please try again.');
    } finally {
      setDownloadLoading(false);
    }
  };

  // Preview Backup Function
  const handlePreviewBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const backupData = JSON.parse(content);
        
        // Validate backup data structure
        if (!backupData.settings) {
          alert('Invalid backup file format. Missing settings data.');
          return;
        }
        
        setPreviewData(backupData);
        setShowPreview(true);
        
      } catch (error) {
        console.error('Error previewing backup:', error);
        alert('❌ Failed to preview backup. Please make sure you selected a valid backup file.');
      }
    };
    
    reader.onerror = () => {
      alert('❌ Error reading file. Please try again.');
    };
    
    reader.readAsText(file);
  };

  // Import Backup Function
  const handleImportBackup = async () => {
    try {
      setImportLoading(true);
      
      // Restore settings from preview data
      const importedSettings = previewData.settings;
      
      // Update all settings
      setSettings(prev => ({
        ...prev,
        ...importedSettings
      }));
      
      // Update last backup timestamp
      const restoreTime = new Date().toLocaleString();
      handleChange('lastBackup', restoreTime);
      
      // Save to Firebase
      if (settingsId) {
        await settingsService.update(settingsId, {
          ...importedSettings,
          lastBackup: restoreTime,
          updatedAt: new Date().toISOString(),
          updatedBy: 'Admin (Restored from Backup)'
        });
      }
      
      alert('✅ Settings restored successfully from backup!');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      setShowPreview(false);
      setPreviewData(null);
      
    } catch (error) {
      console.error('Error importing backup:', error);
      alert('❌ Failed to import backup. Please try again.');
    } finally {
      setImportLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Export Settings to Excel
  const exportToExcel = () => {
    try {
      setExportLoading(true);
      
      // Prepare data for Excel
      const settingsArray = Object.entries(settings).map(([key, value]) => ({
        'Setting Name': key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        'Current Value': typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value,
        'Data Type': typeof value,
        'Last Updated': new Date().toLocaleString()
      }));
      
      // Create worksheet
      const ws = XLSX.utils.json_to_sheet(settingsArray);
      
      // Set column widths
      ws['!cols'] = [
        { wch: 30 }, // Setting Name
        { wch: 40 }, // Current Value
        { wch: 15 }, // Data Type
        { wch: 20 }  // Last Updated
      ];
      
      // Create workbook
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'System Settings');
      
      // Add summary sheet
      const summaryData = [
        { 'Metric': 'Total Settings', 'Value': Object.keys(settings).length },
        { 'Metric': 'Export Date', 'Value': new Date().toLocaleString() },
        { 'Metric': 'System Version', 'Value': '1.0.0' },
        { 'Metric': 'Company Name', 'Value': settings.companyName },
        { 'Metric': 'Auto Backup', 'Value': settings.autoBackup ? 'Enabled' : 'Disabled' },
        { 'Metric': 'Backup Frequency', 'Value': settings.backupFrequency },
        { 'Metric': 'Last Backup', 'Value': settings.lastBackup }
      ];
      
      const summaryWs = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');
      
      // Generate filename
      const date = new Date();
      const filename = `settings_export_${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}.xlsx`;
      
      // Export file
      XLSX.writeFile(wb, filename);
      
      alert(`✅ Settings exported to "${filename}" successfully!`);
    } catch (error) {
      console.error('Error exporting settings:', error);
      alert('❌ Failed to export settings. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  // Preview Modal Component
  const PreviewModal = () => {
    if (!showPreview || !previewData) return null;
    
    const settingsData = previewData.settings;
    const settingEntries = Object.entries(settingsData);
    
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }} onClick={() => setShowPreview(false)}>
        <div style={{
          background: 'white',
          borderRadius: '16px',
          maxWidth: '90vw',
          maxHeight: '90vh',
          width: '800px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }} onClick={(e) => e.stopPropagation()}>
          {/* Modal Header */}
          <div style={{
            padding: '20px',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#f9fafb'
          }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>Backup Preview</h2>
              <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>
                Export Date: {new Date(previewData.exportDate || previewData.backupDate).toLocaleString()}
              </p>
            </div>
            <button
              onClick={() => setShowPreview(false)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                padding: '5px',
                color: '#666'
              }}
            >
              ×
            </button>
          </div>
          
          {/* Modal Body */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px'
          }}>
            {/* Summary Section */}
            <div style={{
              background: '#f0f9ff',
              padding: '15px',
              borderRadius: '12px',
              marginBottom: '20px'
            }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: '600' }}>Backup Summary</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', fontSize: '13px' }}>
                <div><strong>Version:</strong> {previewData.version || '1.0.0'}</div>
                <div><strong>Backup Type:</strong> {previewData.backupType || previewData.exportType || 'Full Backup'}</div>
                <div><strong>Total Settings:</strong> {Object.keys(settingsData).length}</div>
                <div><strong>Company Name:</strong> {settingsData.companyName}</div>
                <div><strong>Company Email:</strong> {settingsData.companyEmail}</div>
                <div><strong>Auto Backup:</strong> {settingsData.autoBackup ? 'Enabled' : 'Disabled'}</div>
              </div>
            </div>
            
            {/* Settings Table */}
            <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: '600' }}>Settings Details</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px'
              }}>
                <thead>
                  <tr style={{ background: '#f3f4f6', borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Setting Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Value</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {settingEntries.slice(0, 20).map(([key, value]) => (
                    <tr key={key} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '10px', fontWeight: '500' }}>
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </td>
                      <td style={{ padding: '10px', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                      </td>
                      <td style={{ padding: '10px' }}>
                        {typeof value === 'boolean' ? 'Boolean' : typeof value === 'number' ? 'Number' : 'String'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {settingEntries.length > 20 && (
                <div style={{ padding: '10px', textAlign: 'center', color: '#666', fontSize: '12px' }}>
                  ... and {settingEntries.length - 20} more settings
                </div>
              )}
            </div>
          </div>
          
          {/* Modal Footer */}
          <div style={{
            padding: '20px',
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            background: '#f9fafb'
          }}>
            <button
              onClick={() => setShowPreview(false)}
              style={{
                padding: '10px 20px',
                background: '#f3f4f6',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleImportBackup}
              disabled={importLoading}
              style={{
                padding: '10px 20px',
                background: importLoading ? '#9ca3af' : '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: importLoading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                opacity: importLoading ? 0.6 : 1
              }}
            >
              {importLoading ? 'Importing...' : 'Confirm Import'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'general', label: 'General', icon: '⚙️' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'tickets', label: 'Ticket', icon: '🎫' },
    { id: 'security', label: 'Security', icon: '🔒' },
    { id: 'backup', label: 'Backup', icon: '💾' },
    { id: 'integrations', label: 'Integrations', icon: '🔌' },
    { id: 'email', label: 'Email', icon: '📧' },
  ];

  const getMainContentMargin = () => {
    if (isMobile) return '0';
    return collapsed ? '70px' : '250px';
  };

  // Mobile Tabs
  const MobileTabs = () => (
    <div style={{
      background: 'white',
      padding: '12px',
      borderRadius: '16px',
      marginBottom: '16px',
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
    }}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          style={{
            padding: '8px',
            background: activeTab === tab.id ? '#3b82f6' : 'transparent',
            color: activeTab === tab.id ? 'white' : '#666',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: activeTab === tab.id ? '600' : '400',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <span style={{ fontSize: '18px' }}>{tab.icon}</span>
          <span>{tab.label.substring(0, 4)}</span>
        </button>
      ))}
    </div>
  );

  // Desktop Sidebar
  const DesktopSidebar = () => (
    <div style={{
      width: collapsed ? '70px' : '250px',
      height: '100vh',
      background: '#1e293b',
      color: 'white',
      position: 'fixed',
      left: 0,
      top: 0,
      transition: 'width 0.3s',
      overflowX: 'hidden',
      overflowY: 'auto',
      zIndex: 1000
    }}>
      <div style={{ padding: '20px', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {!collapsed ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Image src="/img/logo.jpeg" alt="Company Logo" width={32} height={32} style={{ borderRadius: '6px' }} />
            <h3 style={{ margin: 0, color: 'white', fontSize: '16px' }}>Access Computer</h3>
          </div>
        ) : (
          <div style={{ margin: '0 auto' }}>
            <Image src="/img/logo.jpeg" alt="Company Logo" width={32} height={32} style={{ borderRadius: '6px' }} />
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} style={{ background: '#334155', border: 'none', color: 'white', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer' }}>
          {collapsed ? '→' : '←'}
        </button>
      </div>
      <div style={{ padding: '10px 0' }}>
        {menuItems.map((item) => (
          <div key={item.path} onClick={() => router.push(item.path)} style={{
            display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '12px' : '12px 20px', cursor: 'pointer',
            background: item.path === '/settings' ? '#334155' : 'transparent',
            borderLeft: item.path === '/settings' ? '4px solid #3b82f6' : '4px solid transparent'
          }}>
            <span style={{ fontSize: '20px', minWidth: '30px' }}>{item.icon}</span>
            {!collapsed && <span style={{ marginLeft: '10px' }}>{item.label}</span>}
          </div>
        ))}
      </div>
      {!collapsed && (
        <div style={{ position: 'absolute', bottom: 0, width: '100%', padding: '20px', borderTop: '1px solid #334155', background: '#1e293b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', background: '#3b82f6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>A</div>
            <div><div style={{ fontWeight: 'bold' }}>Admin User</div><div style={{ fontSize: '12px', color: '#94a3b8' }}>admin@itasset.com</div></div>
          </div>
        </div>
      )}
    </div>
  );

  // Mobile Sidebar
  const MobileSidebar = () => (
    <>
      {mobileSidebarOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000 }} onClick={() => setMobileSidebarOpen(false)} />
      )}
      <div style={{
        position: 'fixed', top: 0, left: mobileSidebarOpen ? 0 : '-280px', width: '280px', height: '100%',
        background: '#1e293b', color: 'white', zIndex: 1001, transition: 'left 0.3s ease',
        display: 'flex', flexDirection: 'column', boxShadow: '2px 0 10px rgba(0,0,0,0.1)'
      }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Image src="/img/logo.jpeg" alt="Company Logo" width={32} height={32} style={{ borderRadius: '6px' }} />
            <h3 style={{ margin: 0, color: 'white', fontSize: '18px' }}>Access Computer</h3>
          </div>
          <button onClick={() => setMobileSidebarOpen(false)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer', padding: '5px' }}>×</button>
        </div>
        <div style={{ padding: '20px', borderBottom: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '50px', height: '50px', background: '#3b82f6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '18px' }}>A</div>
            <div><div style={{ fontWeight: 'bold', fontSize: '16px' }}>Admin User</div><div style={{ fontSize: '12px', color: '#94a3b8' }}>admin@itasset.com</div></div>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
          {menuItems.map((item) => (
            <div key={item.path} onClick={() => { router.push(item.path); setMobileSidebarOpen(false); }} style={{
              display: 'flex', alignItems: 'center', padding: '14px 20px', cursor: 'pointer',
              background: item.path === '/settings' ? '#334155' : 'transparent',
              borderLeft: item.path === '/settings' ? '4px solid #3b82f6' : '4px solid transparent',
              margin: '0 8px', borderRadius: '8px'
            }}>
              <span style={{ fontSize: '22px', minWidth: '40px' }}>{item.icon}</span>
              <span style={{ marginLeft: '12px', fontSize: '15px' }}>{item.label}</span>
            </div>
          ))}
        </div>
        <div style={{ padding: '20px', borderTop: '1px solid #334155', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>
          <div>© 2026 Dcodes tech Manager</div>
          <div style={{ marginTop: '5px' }}>Version 1.0.0</div>
        </div>
      </div>
    </>
  );

  // Mobile Header
  const MobileHeader = () => (
    <div style={{
      position: 'sticky', top: 0, background: 'white', padding: '12px 16px', borderBottom: '1px solid #e5e7eb',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 99, boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button onClick={() => setMobileSidebarOpen(true)} style={{ background: '#f3f4f6', border: 'none', fontSize: '22px', cursor: 'pointer', padding: '10px', borderRadius: '12px', width: '44px', height: '44px' }}>☰</button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Image src="/img/logo.jpeg" alt="Company Logo" width={36} height={36} style={{ borderRadius: '8px' }} />
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Settings</h3>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {saveSuccess && <div style={{ background: '#d1fae5', color: '#166534', padding: '6px 12px', borderRadius: '12px', fontSize: '11px' }}>✅ Saved!</div>}
        <button onClick={handleSave} disabled={loading} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '12px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: '600', minHeight: '44px', opacity: loading ? 0.6 : 1 }}>💾 Save</button>
      </div>
    </div>
  );

  if (loading && !settingsId) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading settings...</div>
      </div>
    );
  }

  return (
    <>
      <PreviewModal />
      
      {/* Mobile View */}
      {isMobile ? (
        <div style={{ minHeight: '100vh', background: '#f9fafb', display: 'flex', flexDirection: 'column' }}>
          <MobileHeader />
          <MobileSidebar />

          <div style={{ flex: 1, padding: '16px', width: '100%', boxSizing: 'border-box' }}>
            <MobileTabs />

            <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              {/* General Settings - Mobile */}
              {activeTab === 'general' && (
                <div>
                  <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>General Settings</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Company Name</label><input type="text" value={settings.companyName} onChange={(e) => handleChange('companyName', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '14px' }} /></div>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Company Email</label><input type="email" value={settings.companyEmail} onChange={(e) => handleChange('companyEmail', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '14px' }} /></div>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Company Phone</label><input type="text" value={settings.companyPhone} onChange={(e) => handleChange('companyPhone', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '14px' }} /></div>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Timezone</label><select value={settings.timezone} onChange={(e) => handleChange('timezone', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '14px', background: 'white' }}><option value="Asia/Kolkata">Asia/Kolkata (IST)</option><option value="Asia/Dubai">Asia/Dubai (GST)</option></select></div>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Date Format</label><select value={settings.dateFormat} onChange={(e) => handleChange('dateFormat', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '14px', background: 'white' }}><option value="DD/MM/YYYY">DD/MM/YYYY</option><option value="MM/DD/YYYY">MM/DD/YYYY</option></select></div>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Currency</label><select value={settings.currency} onChange={(e) => handleChange('currency', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '14px', background: 'white' }}><option value="INR">INR (₹)</option><option value="USD">USD ($)</option></select></div>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Company Address</label><textarea value={settings.companyAddress} onChange={(e) => handleChange('companyAddress', e.target.value)} rows={3} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '14px' }} /></div>
                  </div>
                </div>
              )}

              {/* Notification Settings - Mobile */}
              {activeTab === 'notifications' && (
                <div>
                  <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>Notification Settings</h2>
                  <div style={{ marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '15px', marginBottom: '12px', fontWeight: '600' }}>Channels</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.emailNotifications} onChange={(e) => handleChange('emailNotifications', e.target.checked)} /><span>Email Notifications</span></label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.whatsappNotifications} onChange={(e) => handleChange('whatsappNotifications', e.target.checked)} /><span>WhatsApp Notifications</span></label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.smsNotifications} onChange={(e) => handleChange('smsNotifications', e.target.checked)} /><span>SMS Notifications</span></label>
                    </div>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', marginBottom: '12px', fontWeight: '600' }}>Events</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.ticketCreated} onChange={(e) => handleChange('ticketCreated', e.target.checked)} /><span>Ticket Created</span></label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.ticketAssigned} onChange={(e) => handleChange('ticketAssigned', e.target.checked)} /><span>Ticket Assigned</span></label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.ticketResolved} onChange={(e) => handleChange('ticketResolved', e.target.checked)} /><span>Ticket Resolved</span></label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.amcExpiryReminder} onChange={(e) => handleChange('amcExpiryReminder', e.target.checked)} /><span>AMC Expiry Reminder</span></label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.warrantyExpiryReminder} onChange={(e) => handleChange('warrantyExpiryReminder', e.target.checked)} /><span>Warranty Expiry Reminder</span></label>
                    </div>
                  </div>
                </div>
              )}

              {/* Ticket Settings - Mobile */}
              {activeTab === 'tickets' && (
                <div>
                  <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>Ticket Settings</h2>
                  <div style={{ marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '15px', marginBottom: '12px', fontWeight: '600' }}>Configuration</h3>
                    <div style={{ marginBottom: '12px' }}><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Ticket ID Prefix</label><input type="text" value={settings.ticketIdPrefix} onChange={(e) => handleChange('ticketIdPrefix', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }} /></div>
                    <div style={{ marginBottom: '12px' }}><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Default Priority</label><select value={settings.defaultPriority} onChange={(e) => handleChange('defaultPriority', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}><input type="checkbox" checked={settings.autoTicketId} onChange={(e) => handleChange('autoTicketId', e.target.checked)} /><span>Auto-generate Ticket ID</span></label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}><input type="checkbox" checked={settings.autoAssign} onChange={(e) => handleChange('autoAssign', e.target.checked)} /><span>Auto-assign tickets</span></label>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', marginBottom: '12px', fontWeight: '600' }}>Lifecycle</h3>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}><input type="checkbox" checked={settings.allowReopen} onChange={(e) => handleChange('allowReopen', e.target.checked)} /><span>Allow reopening closed tickets</span></label>
                    {settings.allowReopen && (<div style={{ marginBottom: '12px', marginLeft: '24px' }}><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Reopen Window (days)</label><select value={settings.reopenDays} onChange={(e) => handleChange('reopenDays', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }}><option value="3">3 days</option><option value="7">7 days</option><option value="15">15 days</option><option value="30">30 days</option></select></div>)}
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.requireSolution} onChange={(e) => handleChange('requireSolution', e.target.checked)} /><span>Require solution note when closing</span></label>
                  </div>
                </div>
              )}

              {/* Security Settings - Mobile */}
              {activeTab === 'security' && (
                <div>
                  <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>Security Settings</h2>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}><input type="checkbox" checked={settings.twoFactorAuth} onChange={(e) => handleChange('twoFactorAuth', e.target.checked)} /><span>Two-Factor Authentication</span></label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}><input type="checkbox" checked={settings.ipWhitelisting} onChange={(e) => handleChange('ipWhitelisting', e.target.checked)} /><span>IP Whitelisting</span></label>
                  <div style={{ marginBottom: '12px' }}><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Session Timeout (minutes)</label><select value={settings.sessionTimeout} onChange={(e) => handleChange('sessionTimeout', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }}><option value="15">15 min</option><option value="30">30 min</option><option value="60">1 hour</option></select></div>
                  <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Password Expiry (days)</label><select value={settings.passwordExpiry} onChange={(e) => handleChange('passwordExpiry', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }}><option value="30">30 days</option><option value="60">60 days</option><option value="90">90 days</option></select></div>
                </div>
              )}

              {/* Backup Settings - Mobile with Preview */}
              {activeTab === 'backup' && (
                <div>
                  <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>Backup Settings</h2>
                  <div style={{ background: '#f0f9ff', padding: '12px', borderRadius: '12px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span>💾</span>
                      <div>
                        <div style={{ fontWeight: '500' }}>Last Backup</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>{settings.lastBackup}</div>
                      </div>
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                    <input type="checkbox" checked={settings.autoBackup} onChange={(e) => handleChange('autoBackup', e.target.checked)} />
                    <span>Enable Automatic Backups</span>
                  </label>
                  {settings.autoBackup && (
                    <>
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Backup Frequency</label>
                        <select value={settings.backupFrequency} onChange={(e) => handleChange('backupFrequency', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }}>
                          <option value="daily">Daily</option>
                          <option value="weekly">Weekly</option>
                          <option value="monthly">Monthly</option>
                        </select>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Backup Time</label>
                        <input type="time" value={settings.backupTime} onChange={(e) => handleChange('backupTime', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }} />
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>Retention Period</label>
                        <select value={settings.retentionDays} onChange={(e) => handleChange('retentionDays', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }}>
                          <option value="7">7 days</option>
                          <option value="15">15 days</option>
                          <option value="30">30 days</option>
                          <option value="60">60 days</option>
                          <option value="90">90 days</option>
                        </select>
                      </div>
                    </>
                  )}
                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexDirection: 'column' }}>
                    <button 
                      onClick={handleBackupNow} 
                      disabled={backupLoading}
                      style={{ 
                        padding: '12px', 
                        background: backupLoading ? '#9ca3af' : '#3b82f6', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '12px', 
                        cursor: backupLoading ? 'not-allowed' : 'pointer',
                        opacity: backupLoading ? 0.6 : 1
                      }}
                    >
                      {backupLoading ? '⏳ Creating Backup...' : '💾 Backup Now'}
                    </button>
                    <button 
                      onClick={handleDownloadBackup}
                      disabled={downloadLoading}
                      style={{ 
                        padding: '12px', 
                        background: downloadLoading ? '#9ca3af' : '#10b981', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '12px', 
                        cursor: downloadLoading ? 'not-allowed' : 'pointer',
                        opacity: downloadLoading ? 0.6 : 1
                      }}
                    >
                      {downloadLoading ? '⏳ Preparing Download...' : '📥 Download Backup'}
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handlePreviewBackup}
                      accept=".json"
                      style={{ display: 'none' }}
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      style={{ 
                        padding: '12px', 
                        background: '#8b5cf6', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '12px', 
                        cursor: 'pointer'
                      }}
                    >
                      📤 Import Backup (Preview)
                    </button>
                    <button 
                      onClick={exportToExcel}
                      disabled={exportLoading}
                      style={{ 
                        padding: '12px', 
                        background: exportLoading ? '#9ca3af' : '#f59e0b', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '12px', 
                        cursor: exportLoading ? 'not-allowed' : 'pointer',
                        opacity: exportLoading ? 0.6 : 1
                      }}
                    >
                      {exportLoading ? '⏳ Exporting...' : '📊 Export Settings to Excel'}
                    </button>
                  </div>
                </div>
              )}

              {/* Email Settings - Mobile */}
              {activeTab === 'email' && (
                <div>
                  <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>Email Settings</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>SMTP Server</label><input type="text" value={settings.smtpServer} onChange={(e) => handleChange('smtpServer', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }} /></div>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>SMTP Port</label><input type="text" value={settings.smtpPort} onChange={(e) => handleChange('smtpPort', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }} /></div>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>SMTP Username</label><input type="text" value={settings.smtpUsername} onChange={(e) => handleChange('smtpUsername', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }} /></div>
                    <div><label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: '#666' }}>SMTP Password</label><input type="password" value={settings.smtpPassword} onChange={(e) => handleChange('smtpPassword', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }} /></div>
                    <button style={{ padding: '12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', marginTop: '8px' }}>Test Email Configuration</button>
                  </div>
                </div>
              )}

              {/* Integrations Settings - Mobile */}
              {activeTab === 'integrations' && (
                <div>
                  <h2 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>Integrations</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.whatsappBusinessApi} onChange={(e) => handleChange('whatsappBusinessApi', e.target.checked)} /><span>WhatsApp Business API</span></label>
                    {settings.whatsappBusinessApi && (<input type="text" placeholder="WhatsApp Business Phone Number" value={settings.whatsappPhoneNumber} onChange={(e) => handleChange('whatsappPhoneNumber', e.target.value)} style={{ width: '100%', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '12px' }} />)}
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.googleCalendar} onChange={(e) => handleChange('googleCalendar', e.target.checked)} /><span>Google Calendar Integration</span></label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.slackIntegration} onChange={(e) => handleChange('slackIntegration', e.target.checked)} /><span>Slack Integration</span></label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={settings.apiAccess} onChange={(e) => handleChange('apiAccess', e.target.checked)} /><span>API Access</span></label>
                    {settings.apiAccess && (<><div style={{ background: '#f3f4f6', padding: '12px', borderRadius: '8px' }}><div style={{ fontSize: '11px', color: '#666' }}>API Key</div><div style={{ fontSize: '13px', fontWeight: '500', fontFamily: 'monospace' }}>{settings.apiKey || 'api_live_' + Math.random().toString(36).substring(2, 15)}</div></div><button style={{ padding: '8px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Regenerate API Key</button></>)}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div style={{ background: 'white', padding: '12px', borderTop: '1px solid #e5e7eb', textAlign: 'center', color: '#6b7280', fontSize: '11px' }}>
            © {new Date().getFullYear()} Dcodes tech Manager. All rights reserved.
          </div>
        </div>
      ) : (
        /* Desktop View */
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f9fafb', overflowX: 'hidden' }}>
          <DesktopSidebar />

          <div style={{ 
            marginLeft: getMainContentMargin(),
            flex: 1,
            width: `calc(100% - ${getMainContentMargin()})`,
            minHeight: '100vh',
            transition: 'margin-left 0.3s, width 0.3s',
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Desktop Header */}
            <div style={{ background: 'white', padding: '20px 30px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
              <h1 style={{ margin: 0, fontSize: '24px', color: '#1f2937' }}>Settings</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                <button style={{ background: '#f3f4f6', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '8px', borderRadius: '50%', width: '40px', height: '40px', position: 'relative' }}>🔔</button>
                {saveSuccess && <div style={{ background: '#d1fae5', color: '#166534', padding: '8px 16px', borderRadius: '8px', fontSize: '13px' }}>✅ Settings saved successfully!</div>}
                <button onClick={handleSave} disabled={loading} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', opacity: loading ? 0.6 : 1 }}>💾 Save Changes</button>
              </div>
            </div>

            {/* Desktop Content */}
            <div style={{ padding: '30px', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box', flex: 1 }}>
              {/* Tabs */}
              <div style={{ background: 'white', padding: '10px', borderRadius: '16px', marginBottom: '30px', display: 'flex', gap: '8px', flexWrap: 'wrap', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                {tabs.map((tab) => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                    padding: '10px 20px', background: activeTab === tab.id ? '#3b82f6' : 'transparent',
                    color: activeTab === tab.id ? 'white' : '#666', border: 'none', borderRadius: '8px',
                    cursor: 'pointer', fontSize: '13px', fontWeight: activeTab === tab.id ? '500' : 'normal',
                    display: 'flex', alignItems: 'center', gap: '5px'
                  }}><span>{tab.icon}</span>{tab.label}</button>
                ))}
              </div>

              {/* Settings Content - Desktop */}
              <div style={{ background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                {activeTab === 'general' && (
                  <div>
                    <h2 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>General Settings</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Company Name</label><input type="text" value={settings.companyName} onChange={(e) => handleChange('companyName', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }} /></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Company Email</label><input type="email" value={settings.companyEmail} onChange={(e) => handleChange('companyEmail', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }} /></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Company Phone</label><input type="text" value={settings.companyPhone} onChange={(e) => handleChange('companyPhone', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }} /></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Timezone</label><select value={settings.timezone} onChange={(e) => handleChange('timezone', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}><option value="Asia/Kolkata">Asia/Kolkata (IST)</option><option value="Asia/Dubai">Asia/Dubai (GST)</option></select></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Date Format</label><select value={settings.dateFormat} onChange={(e) => handleChange('dateFormat', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}><option value="DD/MM/YYYY">DD/MM/YYYY</option><option value="MM/DD/YYYY">MM/DD/YYYY</option></select></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Currency</label><select value={settings.currency} onChange={(e) => handleChange('currency', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}><option value="INR">INR (₹)</option><option value="USD">USD ($)</option></select></div>
                    </div>
                    <div style={{ marginTop: '20px' }}><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Company Address</label><textarea value={settings.companyAddress} onChange={(e) => handleChange('companyAddress', e.target.value)} rows={3} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }} /></div>
                  </div>
                )}

                {activeTab === 'notifications' && (
                  <div>
                    <h2 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Notification Settings</h2>
                    <div style={{ marginBottom: '25px' }}>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>Channels</h3>
                      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input type="checkbox" checked={settings.emailNotifications} onChange={(e) => handleChange('emailNotifications', e.target.checked)} /> Email</label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input type="checkbox" checked={settings.whatsappNotifications} onChange={(e) => handleChange('whatsappNotifications', e.target.checked)} /> WhatsApp</label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input type="checkbox" checked={settings.smsNotifications} onChange={(e) => handleChange('smsNotifications', e.target.checked)} /> SMS</label>
                      </div>
                    </div>
                    <div>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>Events</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                        <label><input type="checkbox" checked={settings.ticketCreated} onChange={(e) => handleChange('ticketCreated', e.target.checked)} /> Ticket Created</label>
                        <label><input type="checkbox" checked={settings.ticketAssigned} onChange={(e) => handleChange('ticketAssigned', e.target.checked)} /> Ticket Assigned</label>
                        <label><input type="checkbox" checked={settings.ticketResolved} onChange={(e) => handleChange('ticketResolved', e.target.checked)} /> Ticket Resolved</label>
                        <label><input type="checkbox" checked={settings.amcExpiryReminder} onChange={(e) => handleChange('amcExpiryReminder', e.target.checked)} /> AMC Expiry</label>
                        <label><input type="checkbox" checked={settings.warrantyExpiryReminder} onChange={(e) => handleChange('warrantyExpiryReminder', e.target.checked)} /> Warranty Expiry</label>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'tickets' && (
                  <div>
                    <h2 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Ticket Settings</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Ticket ID Prefix</label><input type="text" value={settings.ticketIdPrefix} onChange={(e) => handleChange('ticketIdPrefix', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }} /></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Default Priority</label><select value={settings.defaultPriority} onChange={(e) => handleChange('defaultPriority', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
                    </div>
                    <div style={{ marginTop: '15px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}><input type="checkbox" checked={settings.autoTicketId} onChange={(e) => handleChange('autoTicketId', e.target.checked)} /> Auto-generate Ticket ID</label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}><input type="checkbox" checked={settings.autoAssign} onChange={(e) => handleChange('autoAssign', e.target.checked)} /> Auto-assign tickets</label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}><input type="checkbox" checked={settings.allowReopen} onChange={(e) => handleChange('allowReopen', e.target.checked)} /> Allow reopening closed tickets</label>
                      {settings.allowReopen && (<div style={{ marginLeft: '24px', marginBottom: '10px' }}><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Reopen Window (days)</label><select value={settings.reopenDays} onChange={(e) => handleChange('reopenDays', e.target.value)} style={{ width: '200px', padding: '8px', border: '1px solid #ddd', borderRadius: '5px' }}><option value="3">3 days</option><option value="7">7 days</option><option value="15">15 days</option><option value="30">30 days</option></select></div>)}
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input type="checkbox" checked={settings.requireSolution} onChange={(e) => handleChange('requireSolution', e.target.checked)} /> Require solution note when closing</label>
                    </div>
                  </div>
                )}

                {activeTab === 'security' && (
                  <div>
                    <h2 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Security Settings</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Session Timeout (minutes)</label><select value={settings.sessionTimeout} onChange={(e) => handleChange('sessionTimeout', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}><option value="15">15 min</option><option value="30">30 min</option><option value="60">1 hour</option></select></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Password Expiry (days)</label><select value={settings.passwordExpiry} onChange={(e) => handleChange('passwordExpiry', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}><option value="30">30 days</option><option value="60">60 days</option><option value="90">90 days</option></select></div>
                    </div>
                    <div style={{ marginTop: '15px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}><input type="checkbox" checked={settings.twoFactorAuth} onChange={(e) => handleChange('twoFactorAuth', e.target.checked)} /> Two-Factor Authentication</label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input type="checkbox" checked={settings.ipWhitelisting} onChange={(e) => handleChange('ipWhitelisting', e.target.checked)} /> IP Whitelisting</label>
                    </div>
                  </div>
                )}

                {activeTab === 'backup' && (
                  <div>
                    <h2 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Backup Settings</h2>
                    <div style={{ background: '#f0f9ff', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                      <strong>Last Backup:</strong> {settings.lastBackup}
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                      <input type="checkbox" checked={settings.autoBackup} onChange={(e) => handleChange('autoBackup', e.target.checked)} /> 
                      Enable Automatic Backups
                    </label>
                    {settings.autoBackup && (
                      <>
                        <div style={{ marginBottom: '15px' }}>
                          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Backup Frequency</label>
                          <select value={settings.backupFrequency} onChange={(e) => handleChange('backupFrequency', e.target.value)} style={{ width: '200px', padding: '8px', border: '1px solid #ddd', borderRadius: '5px' }}>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                          </select>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Backup Time</label>
                          <input type="time" value={settings.backupTime} onChange={(e) => handleChange('backupTime', e.target.value)} style={{ width: '200px', padding: '8px', border: '1px solid #ddd', borderRadius: '5px' }} />
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>Retention Period</label>
                          <select value={settings.retentionDays} onChange={(e) => handleChange('retentionDays', e.target.value)} style={{ width: '200px', padding: '8px', border: '1px solid #ddd', borderRadius: '5px' }}>
                            <option value="7">7 days</option>
                            <option value="15">15 days</option>
                            <option value="30">30 days</option>
                            <option value="60">60 days</option>
                            <option value="90">90 days</option>
                          </select>
                        </div>
                      </>
                    )}
                    <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
                      <button 
                        onClick={handleBackupNow} 
                        disabled={backupLoading}
                        style={{ 
                          padding: '8px 16px', 
                          background: backupLoading ? '#9ca3af' : '#3b82f6', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '5px', 
                          cursor: backupLoading ? 'not-allowed' : 'pointer',
                          opacity: backupLoading ? 0.6 : 1
                        }}
                      >
                        {backupLoading ? 'Creating Backup...' : 'Backup Now'}
                      </button>
                      <button 
                        onClick={handleDownloadBackup}
                        disabled={downloadLoading}
                        style={{ 
                          padding: '8px 16px', 
                          background: downloadLoading ? '#9ca3af' : '#10b981', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '5px', 
                          cursor: downloadLoading ? 'not-allowed' : 'pointer',
                          opacity: downloadLoading ? 0.6 : 1
                        }}
                      >
                        {downloadLoading ? 'Preparing...' : 'Download Backup'}
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handlePreviewBackup}
                        accept=".json"
                        style={{ display: 'none' }}
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        style={{ 
                          padding: '8px 16px', 
                          background: '#8b5cf6', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '5px', 
                          cursor: 'pointer'
                        }}
                      >
                        Import Backup (Preview)
                      </button>
                      <button 
                        onClick={exportToExcel}
                        disabled={exportLoading}
                        style={{ 
                          padding: '8px 16px', 
                          background: exportLoading ? '#9ca3af' : '#f59e0b', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '5px', 
                          cursor: exportLoading ? 'not-allowed' : 'pointer',
                          opacity: exportLoading ? 0.6 : 1
                        }}
                      >
                        {exportLoading ? 'Exporting...' : 'Export Settings'}
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'email' && (
                  <div>
                    <h2 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Email Settings</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>SMTP Server</label><input type="text" value={settings.smtpServer} onChange={(e) => handleChange('smtpServer', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }} /></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>SMTP Port</label><input type="text" value={settings.smtpPort} onChange={(e) => handleChange('smtpPort', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }} /></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>SMTP Username</label><input type="text" value={settings.smtpUsername} onChange={(e) => handleChange('smtpUsername', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }} /></div>
                      <div><label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', color: '#666' }}>SMTP Password</label><input type="password" value={settings.smtpPassword} onChange={(e) => handleChange('smtpPassword', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }} /></div>
                    </div>
                    <button style={{ marginTop: '20px', padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Test Email Configuration</button>
                  </div>
                )}

                {activeTab === 'integrations' && (
                  <div>
                    <h2 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Integrations</h2>
                    <div style={{ marginBottom: '15px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}><input type="checkbox" checked={settings.whatsappBusinessApi} onChange={(e) => handleChange('whatsappBusinessApi', e.target.checked)} /> WhatsApp Business API</label>
                      {settings.whatsappBusinessApi && (<input type="text" placeholder="WhatsApp Business Phone Number" value={settings.whatsappPhoneNumber} onChange={(e) => handleChange('whatsappPhoneNumber', e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', marginTop: '10px' }} />)}
                    </div>
                    <div style={{ marginBottom: '15px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}><input type="checkbox" checked={settings.googleCalendar} onChange={(e) => handleChange('googleCalendar', e.target.checked)} /> Google Calendar Integration</label>
                    </div>
                    <div style={{ marginBottom: '15px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}><input type="checkbox" checked={settings.slackIntegration} onChange={(e) => handleChange('slackIntegration', e.target.checked)} /> Slack Integration</label>
                    </div>
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}><input type="checkbox" checked={settings.apiAccess} onChange={(e) => handleChange('apiAccess', e.target.checked)} /> API Access</label>
                      {settings.apiAccess && (<><div style={{ background: '#f3f4f6', padding: '12px', borderRadius: '8px', marginBottom: '10px' }}><div style={{ fontSize: '12px', color: '#666' }}>API Key</div><div style={{ fontSize: '14px', fontWeight: '500', fontFamily: 'monospace' }}>{settings.apiKey || 'api_live_' + Math.random().toString(36).substring(2, 15)}</div></div><button style={{ padding: '6px 12px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Regenerate API Key</button></>)}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div style={{ background: 'white', padding: '15px 30px', borderTop: '1px solid #e5e7eb', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
              © {new Date().getFullYear()} Dcodes tech. All rights reserved.
            </div>
          </div>
        </div>
      )}
    </>
  );
}