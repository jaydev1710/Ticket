'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { deviceService, companyService } from '../../lib/firebase-services';

export default function DevicesPage() {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [isMobile, setIsMobile] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  
  // State for Firebase data
  const [devices, setDevices] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    type: 'Laptop',
    brand: '',
    model: '',
    serialNumber: '',
    assetTag: '',
    companyId: '',
    companyName: '',
    location: '',
    status: 'Active',
    warranty: '',
    warrantyStatus: 'Active',
    amc: 'No',
    amcExpiry: '',
    lastMaintenance: '',
    nextMaintenance: '',
    processor: '',
    ram: '',
    storage: '',
    os: '',
    ipAddress: '',
    assignedTo: '',
    purchaseDate: '',
    purchasePrice: '',
    vendor: '',
    notes: ''
  });
  const [isEditing, setIsEditing] = useState(false);

  // Fetch devices and companies from Firebase
  useEffect(() => {
    fetchDevices();
    fetchCompanies();
  }, []);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const data = await deviceService.getAll();
      const transformedDevices = data.map((item: any) => ({
        id: item.documentId,
        name: item.name || '',
        type: item.type || 'Laptop',
        brand: item.brand || '',
        model: item.model || '',
        serialNumber: item.serialNumber || '',
        assetTag: item.assetTag || '',
        companyId: item.companyId || '',
        company: item.companyName || '',
        location: item.location || '',
        status: item.status || 'Active',
        warranty: item.warranty || '',
        warrantyStatus: item.warrantyStatus || 'Active',
        amc: item.amc || 'No',
        amcExpiry: item.amcExpiry || '',
        lastMaintenance: item.lastMaintenance || '',
        nextMaintenance: item.nextMaintenance || '',
        processor: item.processor || '',
        ram: item.ram || '',
        storage: item.storage || '',
        os: item.os || '',
        ipAddress: item.ipAddress || '',
        assignedTo: item.assignedTo || '',
        purchaseDate: item.purchaseDate || '',
        purchasePrice: item.purchasePrice || '',
        vendor: item.vendor || '',
        notes: item.notes || '',
        createdAt: item.createdAt
      }));
      setDevices(transformedDevices);
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const data = await companyService.getAll();
      const transformedCompanies = data.map((item: any) => ({
        id: item.documentId,
        name: item.name || '',
        location: item.location || ''
      }));
      setCompanies(transformedCompanies);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  // Calculate stats from real data
  const stats = {
    total: devices.length,
    active: devices.filter(d => d.status === 'Active').length,
    maintenance: devices.filter(d => d.status === 'Maintenance').length,
    expiringWarranty: devices.filter(d => d.warrantyStatus === 'Expiring').length,
  };

  const filteredDevices = devices.filter(device => {
    const matchesSearch = device.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         device.serialNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         device.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         device.assignedTo?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || device.type === filterType;
    return matchesSearch && matchesType;
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Active': return { bg: '#dcfce7', color: '#166534' };
      case 'Maintenance': return { bg: '#fef3c7', color: '#92400e' };
      default: return { bg: '#f3f4f6', color: '#6b7280' };
    }
  };

  const getWarrantyColor = (status: string) => {
    switch(status) {
      case 'Active': return { bg: '#dbeafe', color: '#1e40af' };
      case 'Expiring': return { bg: '#fef3c7', color: '#92400e' };
      default: return { bg: '#f3f4f6', color: '#6b7280' };
    }
  };

  const getDeviceIcon = (type: string) => {
    switch(type) {
      case 'Laptop': return '💻';
      case 'Desktop': return '🖥️';
      case 'Printer': return '🖨️';
      case 'Server': return '🔧';
      case 'Network': return '🌐';
      default: return '📱';
    }
  };

  const getMainContentMargin = () => {
    if (isMobile) return '0';
    return collapsed ? '70px' : '250px';
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCompanySelect = (companyId: string) => {
    const selectedCompany = companies.find(c => c.id === companyId);
    setFormData(prev => ({
      ...prev,
      companyId: companyId,
      companyName: selectedCompany?.name || ''
    }));
  };

  const handleAddDevice = async () => {
    // Validation
    if (!formData.name.trim()) {
      alert('Please enter device name');
      return;
    }
    if (!formData.serialNumber.trim()) {
      alert('Please enter serial number');
      return;
    }
    if (!formData.companyId) {
      alert('Please select a company');
      return;
    }

    try {
      setLoading(true);
      await deviceService.add({
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      await fetchDevices();
      setShowModal(false);
      setFormData({
        name: '',
        type: 'Laptop',
        brand: '',
        model: '',
        serialNumber: '',
        assetTag: '',
        companyId: '',
        companyName: '',
        location: '',
        status: 'Active',
        warranty: '',
        warrantyStatus: 'Active',
        amc: 'No',
        amcExpiry: '',
        lastMaintenance: '',
        nextMaintenance: '',
        processor: '',
        ram: '',
        storage: '',
        os: '',
        ipAddress: '',
        assignedTo: '',
        purchaseDate: '',
        purchasePrice: '',
        vendor: '',
        notes: ''
      });
      alert('Device added successfully!');
    } catch (error: any) {
      console.error('Error adding device:', error);
      if (error.code === 'permission-denied') {
        alert('Permission denied. Please check Firebase security rules.');
      } else {
        alert('Failed to add device. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDevice = async () => {
    if (!selectedDevice?.id) return;
    
    try {
      setLoading(true);
      await deviceService.update(selectedDevice.id, {
        ...formData,
        updatedAt: new Date().toISOString()
      });
      await fetchDevices();
      setSelectedDevice(null);
      setShowModal(false);
      alert('Device updated successfully!');
    } catch (error: any) {
      console.error('Error updating device:', error);
      alert('Failed to update device. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDevice = async (deviceId: string) => {
    if (!confirm('Are you sure you want to delete this device? This action cannot be undone.')) return;
    
    try {
      setLoading(true);
      await deviceService.remove(deviceId);
      await fetchDevices();
      setSelectedDevice(null);
      setShowModal(false);
      alert('Device deleted successfully!');
    } catch (error: any) {
      console.error('Error deleting device:', error);
      alert('Failed to delete device. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (device: any) => {
    setSelectedDevice(device);
    setFormData({
      name: device.name || '',
      type: device.type || 'Laptop',
      brand: device.brand || '',
      model: device.model || '',
      serialNumber: device.serialNumber || '',
      assetTag: device.assetTag || '',
      companyId: device.companyId || '',
      companyName: device.company || '',
      location: device.location || '',
      status: device.status || 'Active',
      warranty: device.warranty || '',
      warrantyStatus: device.warrantyStatus || 'Active',
      amc: device.amc || 'No',
      amcExpiry: device.amcExpiry || '',
      lastMaintenance: device.lastMaintenance || '',
      nextMaintenance: device.nextMaintenance || '',
      processor: device.processor || '',
      ram: device.ram || '',
      storage: device.storage || '',
      os: device.os || '',
      ipAddress: device.ipAddress || '',
      assignedTo: device.assignedTo || '',
      purchaseDate: device.purchaseDate || '',
      purchasePrice: device.purchasePrice || '',
      vendor: device.vendor || '',
      notes: device.notes || ''
    });
    setIsEditing(true);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDevice(null);
    setIsEditing(false);
    setFormData({
      name: '',
      type: 'Laptop',
      brand: '',
      model: '',
      serialNumber: '',
      assetTag: '',
      companyId: '',
      companyName: '',
      location: '',
      status: 'Active',
      warranty: '',
      warrantyStatus: 'Active',
      amc: 'No',
      amcExpiry: '',
      lastMaintenance: '',
      nextMaintenance: '',
      processor: '',
      ram: '',
      storage: '',
      os: '',
      ipAddress: '',
      assignedTo: '',
      purchaseDate: '',
      purchasePrice: '',
      vendor: '',
      notes: ''
    });
  };

  // Mobile detection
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

  // Mobile Device Card with Icons at Top Right
  const MobileDeviceCard = ({ device }: { device: any }) => {
    const statusStyle = getStatusColor(device.status);
    const warrantyStyle = getWarrantyColor(device.warrantyStatus);

    return (
      <div
        style={{
          background: 'white',
          borderRadius: '16px',
          padding: '14px',
          marginBottom: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          border: '1px solid #f0f0f0',
          position: 'relative'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
            <span style={{ fontSize: '28px' }}>{getDeviceIcon(device.type)}</span>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 'bold' }}>{device.name}</div>
              <div style={{ fontSize: '10px', color: '#666' }}>{device.serialNumber}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                openEditModal(device);
              }}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '18px',
                cursor: 'pointer',
                padding: '4px',
                color: '#3b82f6',
                borderRadius: '6px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#eff6ff'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
            >
              ✏️
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteDevice(device.id);
              }}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '18px',
                cursor: 'pointer',
                padding: '4px',
                color: '#ef4444',
                borderRadius: '6px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#fee2e2'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
            >
              🗑️
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <span style={{
            background: statusStyle.bg,
            color: statusStyle.color,
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '10px',
            fontWeight: '500'
          }}>
            {device.status}
          </span>
        </div>

        <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '10px', marginBottom: '10px' }}>
          <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>{device.company}</div>
          <div style={{ fontSize: '11px', color: '#666' }}>📍 {device.location || 'N/A'}</div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
          <span style={{
            background: warrantyStyle.bg,
            color: warrantyStyle.color,
            padding: '3px 8px',
            borderRadius: '12px',
            fontSize: '9px',
            fontWeight: '500'
          }}>
            Warranty: {device.warranty || 'N/A'}
          </span>
          {device.amc === 'Yes' && (
            <span style={{
              background: '#dcfce7',
              color: '#166534',
              padding: '3px 8px',
              borderRadius: '12px',
              fontSize: '9px',
              fontWeight: '500'
            }}>
              AMC Active
            </span>
          )}
        </div>

        <div style={{ fontSize: '11px', marginBottom: '8px' }}>
          <span style={{ color: '#666' }}>Assigned to:</span> {device.assignedTo || 'Unassigned'}
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: '10px',
          borderTop: '1px solid #e5e7eb',
          fontSize: '10px',
          color: '#666'
        }}>
          <span>IP: {device.ipAddress || 'N/A'}</span>
          <span>Last Maint: {device.lastMaintenance || 'N/A'}</span>
        </div>
      </div>
    );
  };

  // Desktop Device Card with Icons at Top Right - Reduced space between icons
  const DesktopDeviceCard = ({ device }: { device: any }) => {
    const statusStyle = getStatusColor(device.status);
    const warrantyStyle = getWarrantyColor(device.warrantyStatus);

    return (
      <div 
        style={{
          background: 'white',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          border: '1px solid #f0f0f0',
          transition: 'all 0.2s',
          position: 'relative'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
            <span style={{ fontSize: '30px' }}>{getDeviceIcon(device.type)}</span>
            <div>
              <h3 style={{ margin: '0 0 3px 0', fontSize: '16px', fontWeight: 'bold' }}>{device.name}</h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>{device.serialNumber}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '2px' }}> {/* Reduced gap from 8px to 2px */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                openEditModal(device);
              }}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '18px',
                cursor: 'pointer',
                padding: '6px 4px', /* Reduced horizontal padding */
                color: '#3b82f6',
                borderRadius: '8px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#eff6ff';
                e.currentTarget.style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'none';
                e.currentTarget.style.transform = 'scale(1)';
              }}
              title="Edit Device"
            >
              ✏️
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteDevice(device.id);
              }}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '18px',
                cursor: 'pointer',
                padding: '6px 4px', /* Reduced horizontal padding */
                color: '#ef4444',
                borderRadius: '8px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#fee2e2';
                e.currentTarget.style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'none';
                e.currentTarget.style.transform = 'scale(1)';
              }}
              title="Delete Device"
            >
              🗑️
            </button>
          </div>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <span style={{
            background: statusStyle.bg,
            color: statusStyle.color,
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: '500'
          }}>
            {device.status}
          </span>
        </div>

        <div style={{ marginBottom: '12px', padding: '8px', background: '#f9fafb', borderRadius: '6px' }}>
          <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '3px' }}>{device.company}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>📍 {device.location || 'N/A'}</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px', fontSize: '12px' }}>
          <div><span style={{ color: '#666' }}>Brand:</span> {device.brand || 'N/A'}</div>
          <div><span style={{ color: '#666' }}>Model:</span> {device.model || 'N/A'}</div>
          <div><span style={{ color: '#666' }}>RAM:</span> {device.ram || 'N/A'}</div>
          <div><span style={{ color: '#666' }}>Storage:</span> {device.storage || 'N/A'}</div>
        </div>

        <div style={{ fontSize: '12px', marginBottom: '12px' }}>
          <span style={{ color: '#666' }}>Assigned to:</span> {device.assignedTo || 'Unassigned'}
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
          <span style={{
            background: warrantyStyle.bg,
            color: warrantyStyle.color,
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '10px',
            fontWeight: '500'
          }}>
            Warranty: {device.warranty || 'N/A'}
          </span>
          {device.amc === 'Yes' && (
            <span style={{
              background: '#dcfce7',
              color: '#166534',
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '10px',
              fontWeight: '500'
            }}>
              AMC Active
            </span>
          )}
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: '12px',
          borderTop: '1px solid #e5e7eb',
          fontSize: '11px',
          color: '#666'
        }}>
          <span>IP: {device.ipAddress || 'N/A'}</span>
          <span>Last Maint: {device.lastMaintenance || 'N/A'}</span>
        </div>
      </div>
    );
  };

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
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '12px' : '12px 20px',
            cursor: 'pointer',
            background: item.path === '/devices' ? '#334155' : 'transparent',
            borderLeft: item.path === '/devices' ? '4px solid #3b82f6' : '4px solid transparent'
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
        position: 'fixed',
        top: 0,
        left: mobileSidebarOpen ? 0 : '-280px',
        width: '280px',
        height: '100%',
        background: '#1e293b',
        color: 'white',
        zIndex: 1001,
        transition: 'left 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '2px 0 10px rgba(0,0,0,0.1)'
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
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '16px' }}>Admin User</div>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>admin@itasset.com</div>
            </div>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
          {menuItems.map((item) => (
            <div key={item.path} onClick={() => { router.push(item.path); setMobileSidebarOpen(false); }} style={{
              display: 'flex',
              alignItems: 'center',
              padding: '14px 20px',
              cursor: 'pointer',
              background: item.path === '/devices' ? '#334155' : 'transparent',
              borderLeft: item.path === '/devices' ? '4px solid #3b82f6' : '4px solid transparent',
              margin: '0 8px',
              borderRadius: '8px'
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
      position: 'sticky',
      top: 0,
      background: 'white',
      padding: '12px 16px',
      borderBottom: '1px solid #e5e7eb',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 99,
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button onClick={() => setMobileSidebarOpen(true)} style={{ background: '#f3f4f6', border: 'none', fontSize: '22px', cursor: 'pointer', padding: '10px', borderRadius: '12px', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>☰</button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Image src="/img/logo.jpeg" alt="Company Logo" width={36} height={36} style={{ borderRadius: '8px' }} />
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Devices</h3>
        </div>
      </div>
      <button onClick={() => {
        setIsEditing(false);
        setFormData({
          name: '',
          type: 'Laptop',
          brand: '',
          model: '',
          serialNumber: '',
          assetTag: '',
          companyId: '',
          companyName: '',
          location: '',
          status: 'Active',
          warranty: '',
          warrantyStatus: 'Active',
          amc: 'No',
          amcExpiry: '',
          lastMaintenance: '',
          nextMaintenance: '',
          processor: '',
          ram: '',
          storage: '',
          os: '',
          ipAddress: '',
          assignedTo: '',
          purchaseDate: '',
          purchasePrice: '',
          vendor: '',
          notes: ''
        });
        setShowModal(true);
      }} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', minHeight: '44px' }}>+ Add</button>
    </div>
  );

  if (loading && devices.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading devices...</div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile View */}
      {isMobile ? (
        <div style={{ 
          minHeight: '100vh', 
          background: '#f9fafb',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <MobileHeader />
          <MobileSidebar />

          <div style={{ 
            flex: 1,
            padding: '16px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            {/* Stats Cards - 2 columns */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px',
              marginBottom: '20px'
            }}>
              <div style={{ background: 'white', padding: '14px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>{stats.total}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Devices</div>
              </div>
              <div style={{ background: 'white', padding: '14px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>{stats.active}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Active</div>
              </div>
              <div style={{ background: 'white', padding: '14px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f59e0b' }}>{stats.maintenance}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Maintenance</div>
              </div>
              <div style={{ background: 'white', padding: '14px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444' }}>{stats.expiringWarranty}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Warranty Expiring</div>
              </div>
            </div>

            {/* Search and Filter */}
            <div style={{
              background: 'white',
              padding: '12px',
              borderRadius: '16px',
              marginBottom: '20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}>
              <input
                type="text"
                placeholder="🔍 Search devices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  marginBottom: '10px',
                  background: '#f9fafb'
                }}
              />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '14px',
                  outline: 'none',
                  background: 'white'
                }}
              >
                <option value="all">All Types</option>
                <option value="Laptop">Laptops</option>
                <option value="Desktop">Desktops</option>
                <option value="Printer">Printers</option>
                <option value="Server">Servers</option>
                <option value="Network">Network</option>
              </select>
            </div>

            {/* Devices List - Single Column */}
            <div style={{ width: '100%' }}>
              {filteredDevices.map((device) => (
                <MobileDeviceCard key={device.id} device={device} />
              ))}
              {filteredDevices.length === 0 && !loading && (
                <div style={{ textAlign: 'center', padding: '50px 20px', background: 'white', borderRadius: '16px', color: '#6b7280' }}>
                  No devices found
                </div>
              )}
            </div>
          </div>

          {/* Footer for mobile */}
          <div style={{
            background: 'white',
            padding: '12px',
            borderTop: '1px solid #e5e7eb',
            textAlign: 'center',
            color: '#6b7280',
            fontSize: '11px',
            marginTop: '16px'
          }}>
            © {new Date().getFullYear()} Dcodes tech. All rights reserved.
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
            <div style={{
              background: 'white',
              padding: '20px 30px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '15px'
            }}>
              <h1 style={{ margin: 0, fontSize: '24px', color: '#1f2937' }}>Devices</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <button style={{ background: '#f3f4f6', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '8px', borderRadius: '50%', width: '40px', height: '40px' }}>🔔</button>
                <button onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    name: '',
                    type: 'Laptop',
                    brand: '',
                    model: '',
                    serialNumber: '',
                    assetTag: '',
                    companyId: '',
                    companyName: '',
                    location: '',
                    status: 'Active',
                    warranty: '',
                    warrantyStatus: 'Active',
                    amc: 'No',
                    amcExpiry: '',
                    lastMaintenance: '',
                    nextMaintenance: '',
                    processor: '',
                    ram: '',
                    storage: '',
                    os: '',
                    ipAddress: '',
                    assignedTo: '',
                    purchaseDate: '',
                    purchasePrice: '',
                    vendor: '',
                    notes: ''
                  });
                  setShowModal(true);
                }} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>+ Add Device</button>
              </div>
            </div>

            {/* Desktop Content */}
            <div style={{ 
              padding: '30px',
              maxWidth: '1400px', 
              margin: '0 auto',
              width: '100%',
              boxSizing: 'border-box',
              flex: 1
            }}>
              {/* Stats Cards - 4 columns */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '20px',
                marginBottom: '30px'
              }}>
                <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#3b82f6' }}>{stats.total}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Total Devices</div>
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>{stats.active}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Active</div>
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f59e0b' }}>{stats.maintenance}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Maintenance</div>
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ef4444' }}>{stats.expiringWarranty}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Warranty Expiring</div>
                </div>
              </div>

              {/* Search and Filter */}
              <div style={{
                background: 'white',
                padding: '20px',
                borderRadius: '16px',
                marginBottom: '30px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px' }}>
                  <input
                    type="text"
                    placeholder="Search devices by name, serial number, company..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      outline: 'none',
                      background: '#f9fafb'
                    }}
                  />
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    style={{
                      padding: '12px 16px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '14px',
                      outline: 'none',
                      background: 'white'
                    }}
                  >
                    <option value="all">All Types</option>
                    <option value="Laptop">Laptops</option>
                    <option value="Desktop">Desktops</option>
                    <option value="Printer">Printers</option>
                    <option value="Server">Servers</option>
                    <option value="Network">Network</option>
                  </select>
                </div>
              </div>

              {/* Devices Grid - 3 columns */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '20px'
              }}>
                {filteredDevices.map((device) => (
                  <DesktopDeviceCard key={device.id} device={device} />
                ))}
                {filteredDevices.length === 0 && !loading && (
                  <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '16px', color: '#6b7280', gridColumn: '1/-1' }}>
                    No devices found
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div style={{
              background: 'white',
              padding: '15px 30px',
              borderTop: '1px solid #e5e7eb',
              textAlign: 'center',
              color: '#6b7280',
              fontSize: '14px'
            }}>
              © {new Date().getFullYear()} Dcodes tech. All rights reserved.
            </div>
          </div>
        </div>
      )}

      {/* View/Edit Device Modal */}
      {selectedDevice && !showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          padding: '16px'
        }} onClick={() => setSelectedDevice(null)}>
          <div style={{
            background: 'white',
            padding: isMobile ? '20px' : '24px',
            borderRadius: '20px',
            width: '100%',
            maxWidth: '800px',
            maxHeight: '80vh',
            overflow: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: isMobile ? '18px' : '20px', fontWeight: 'bold' }}>{selectedDevice.name}</h2>
              <button onClick={() => setSelectedDevice(null)} style={{ background: 'none', border: 'none', fontSize: '28px', cursor: 'pointer', padding: '8px' }}>×</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '20px' }}>
              <div>
                <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '12px', marginBottom: '15px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: isMobile ? '14px' : '16px', fontWeight: '600' }}>Basic Information</h3>
                  <div style={{ display: 'grid', gap: '8px', fontSize: isMobile ? '13px' : '14px' }}>
                    <div><span style={{ color: '#666' }}>Type:</span> {selectedDevice.type}</div>
                    <div><span style={{ color: '#666' }}>Brand:</span> {selectedDevice.brand || 'N/A'}</div>
                    <div><span style={{ color: '#666' }}>Model:</span> {selectedDevice.model || 'N/A'}</div>
                    <div><span style={{ color: '#666' }}>Serial Number:</span> {selectedDevice.serialNumber}</div>
                    <div><span style={{ color: '#666' }}>Asset Tag:</span> {selectedDevice.assetTag || 'N/A'}</div>
                  </div>
                </div>
                <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '12px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: isMobile ? '14px' : '16px', fontWeight: '600' }}>Assignment</h3>
                  <div style={{ display: 'grid', gap: '8px', fontSize: isMobile ? '13px' : '14px' }}>
                    <div><span style={{ color: '#666' }}>Company:</span> {selectedDevice.company}</div>
                    <div><span style={{ color: '#666' }}>Location:</span> {selectedDevice.location || 'N/A'}</div>
                    <div><span style={{ color: '#666' }}>Assigned To:</span> {selectedDevice.assignedTo || 'Unassigned'}</div>
                    <div><span style={{ color: '#666' }}>IP Address:</span> {selectedDevice.ipAddress || 'N/A'}</div>
                  </div>
                </div>
              </div>

              <div>
                <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '12px', marginBottom: '15px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: isMobile ? '14px' : '16px', fontWeight: '600' }}>Specifications</h3>
                  <div style={{ display: 'grid', gap: '8px', fontSize: isMobile ? '13px' : '14px' }}>
                    <div><span style={{ color: '#666' }}>Processor:</span> {selectedDevice.processor || 'N/A'}</div>
                    <div><span style={{ color: '#666' }}>RAM:</span> {selectedDevice.ram || 'N/A'}</div>
                    <div><span style={{ color: '#666' }}>Storage:</span> {selectedDevice.storage || 'N/A'}</div>
                    <div><span style={{ color: '#666' }}>OS:</span> {selectedDevice.os || 'N/A'}</div>
                  </div>
                </div>
                <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '12px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: isMobile ? '14px' : '16px', fontWeight: '600' }}>Warranty & Maintenance</h3>
                  <div style={{ display: 'grid', gap: '8px', fontSize: isMobile ? '13px' : '14px' }}>
                    <div><span style={{ color: '#666' }}>Warranty:</span> {selectedDevice.warranty || 'N/A'}</div>
                    <div><span style={{ color: '#666' }}>AMC:</span> {selectedDevice.amc}</div>
                    <div><span style={{ color: '#666' }}>Last Maintenance:</span> {selectedDevice.lastMaintenance || 'N/A'}</div>
                    <div><span style={{ color: '#666' }}>Next Maintenance:</span> {selectedDevice.nextMaintenance || 'N/A'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '15px', background: '#f9fafb', padding: '16px', borderRadius: '12px' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: isMobile ? '14px' : '16px', fontWeight: '600' }}>Purchase Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '10px', fontSize: isMobile ? '13px' : '14px' }}>
                <div><span style={{ color: '#666' }}>Purchase Date:</span> {selectedDevice.purchaseDate || 'N/A'}</div>
                <div><span style={{ color: '#666' }}>Purchase Price:</span> {selectedDevice.purchasePrice || 'N/A'}</div>
                <div><span style={{ color: '#666' }}>Vendor:</span> {selectedDevice.vendor || 'N/A'}</div>
              </div>
            </div>

            {selectedDevice.notes && (
              <div style={{ marginTop: '15px', background: '#f9fafb', padding: '16px', borderRadius: '12px' }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: isMobile ? '13px' : '14px', fontWeight: '600' }}>Notes</h3>
                <div style={{ fontSize: isMobile ? '12px' : '13px', color: '#666' }}>{selectedDevice.notes}</div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px', flexDirection: isMobile ? 'column' : 'row' }}>
              <button onClick={() => openEditModal(selectedDevice)} style={{ padding: isMobile ? '10px' : '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer' }}>Edit Device</button>
              <button onClick={() => handleDeleteDevice(selectedDevice.id)} style={{ padding: isMobile ? '10px' : '10px 20px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer' }}>Delete Device</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Device Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          padding: '16px'
        }} onClick={closeModal}>
          <div style={{
            background: 'white',
            padding: isMobile ? '20px' : '24px',
            borderRadius: '20px',
            width: '100%',
            maxWidth: '700px',
            maxHeight: '80vh',
            overflow: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: isMobile ? '18px' : '20px', fontWeight: 'bold' }}>
              {isEditing ? 'Edit Device' : 'Add New Device'}
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <select 
                name="companyId"
                value={formData.companyId}
                onChange={(e) => handleCompanySelect(e.target.value)}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px', background: 'white' }}
                required
              >
                <option value="">Select Company *</option>
                {companies.map(company => (
                  <option key={company.id} value={company.id}>{company.name}</option>
                ))}
              </select>
              <select 
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px', background: 'white' }}
                required
              >
                <option value="Laptop">Laptop</option>
                <option value="Desktop">Desktop</option>
                <option value="Printer">Printer</option>
                <option value="Server">Server</option>
                <option value="Network">Network</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input 
                type="text" 
                name="name"
                placeholder="Device Name *" 
                value={formData.name}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
                required
              />
              <input 
                type="text" 
                name="brand"
                placeholder="Brand" 
                value={formData.brand}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input 
                type="text" 
                name="model"
                placeholder="Model" 
                value={formData.model}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
              <input 
                type="text" 
                name="serialNumber"
                placeholder="Serial Number *" 
                value={formData.serialNumber}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input 
                type="text" 
                name="assetTag"
                placeholder="Asset Tag" 
                value={formData.assetTag}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
              <select 
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px', background: 'white' }}
              >
                <option value="Active">Active</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Decommissioned">Decommissioned</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input 
                type="text" 
                name="location"
                placeholder="Location" 
                value={formData.location}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
              <input 
                type="text" 
                name="assignedTo"
                placeholder="Assigned To" 
                value={formData.assignedTo}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
            </div>

            <h3 style={{ fontSize: isMobile ? '14px' : '16px', margin: '15px 0 10px 0', fontWeight: '600' }}>Specifications</h3>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input 
                type="text" 
                name="processor"
                placeholder="Processor" 
                value={formData.processor}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
              <input 
                type="text" 
                name="ram"
                placeholder="RAM" 
                value={formData.ram}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
              <input 
                type="text" 
                name="storage"
                placeholder="Storage" 
                value={formData.storage}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
              <input 
                type="text" 
                name="os"
                placeholder="Operating System" 
                value={formData.os}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
            </div>

            <h3 style={{ fontSize: isMobile ? '14px' : '16px', margin: '15px 0 10px 0', fontWeight: '600' }}>Network & Assignment</h3>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input 
                type="text" 
                name="ipAddress"
                placeholder="IP Address" 
                value={formData.ipAddress}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
            </div>

            <h3 style={{ fontSize: isMobile ? '14px' : '16px', margin: '15px 0 10px 0', fontWeight: '600' }}>Warranty & AMC</h3>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input 
                type="date" 
                name="warranty"
                placeholder="Warranty Expiry" 
                value={formData.warranty}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
              <select 
                name="amc"
                value={formData.amc}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px', background: 'white' }}
              >
                <option value="No">No AMC</option>
                <option value="Yes">AMC Active</option>
              </select>
            </div>

            <h3 style={{ fontSize: isMobile ? '14px' : '16px', margin: '15px 0 10px 0', fontWeight: '600' }}>Purchase Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input 
                type="date" 
                name="purchaseDate"
                placeholder="Purchase Date" 
                value={formData.purchaseDate}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
              <input 
                type="text" 
                name="purchasePrice"
                placeholder="Purchase Price" 
                value={formData.purchasePrice}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
              <input 
                type="text" 
                name="vendor"
                placeholder="Vendor" 
                value={formData.vendor}
                onChange={handleInputChange}
                style={{ padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: isMobile ? '14px' : '14px' }} 
              />
            </div>

            <textarea 
              name="notes"
              placeholder="Additional Notes" 
              value={formData.notes}
              onChange={handleInputChange}
              rows={3} 
              style={{ width: '100%', padding: isMobile ? '12px' : '10px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px', fontSize: isMobile ? '14px' : '14px', boxSizing: 'border-box' }}
            ></textarea>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px', flexDirection: isMobile ? 'column' : 'row' }}>
              <button onClick={closeModal} style={{ padding: isMobile ? '10px' : '10px 20px', background: '#f3f4f6', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: isMobile ? '14px' : '14px' }}>Cancel</button>
              {isEditing && selectedDevice?.id && (
                <button 
                  onClick={() => handleDeleteDevice(selectedDevice.id)} 
                  style={{ padding: isMobile ? '10px' : '10px 20px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: isMobile ? '14px' : '14px', fontWeight: '500' }}
                >
                  Delete
                </button>
              )}
              <button 
                onClick={isEditing ? handleUpdateDevice : handleAddDevice}
                disabled={loading}
                style={{ padding: isMobile ? '10px' : '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '12px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: isMobile ? '14px' : '14px', fontWeight: '500', opacity: loading ? 0.6 : 1 }}
              >
                {loading ? 'Saving...' : (isEditing ? 'Update Device' : 'Add Device')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}