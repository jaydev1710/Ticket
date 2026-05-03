'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { companyService } from '../../lib/firebase-services';

export default function CompaniesPage() {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);
  
  // State for Firebase data
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    email: '',
    phone: '',
    altPhone: '',
    location: '',
    address: '',
    gst: '',
    status: 'Active',
    devices: 0,
    tickets: 0,
    since: new Date().getFullYear().toString()
  });
  const [isEditing, setIsEditing] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Fetch companies from Firebase on component mount
  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      console.log('Fetching companies from Firebase...');
      const data = await companyService.getAll();
      console.log('Companies fetched:', data);
      
      const transformedCompanies = data.map((item: any) => ({
        id: item.documentId,
        name: item.name || '',
        contact: item.contact || '',
        email: item.email || '',
        phone: item.phone || '',
        altPhone: item.altPhone || '',
        location: item.location || '',
        address: item.address || '',
        gst: item.gst || '',
        status: item.status || 'Active',
        devices: item.devices || 0,
        tickets: item.tickets || 0,
        since: item.since || new Date().getFullYear().toString()
      }));
      setCompanies(transformedCompanies);
    } catch (error: any) {
      console.error('Error fetching companies:', error);
      if (error.code === 'permission-denied') {
        alert('Permission denied. Please check Firebase security rules in Firebase Console.');
      } else {
        alert('Failed to load companies. Please refresh the page.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats from Firebase data
  const stats = {
    total: companies.length,
    active: companies.filter(c => c.status === 'Active').length,
    devices: companies.reduce((sum, c) => sum + (c.devices || 0), 0),
    tickets: companies.reduce((sum, c) => sum + (c.tickets || 0), 0),
  };

  const filteredCompanies = companies.filter(company =>
    company.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Better mobile detection
  useEffect(() => {
    const checkMobile = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      setIsMobile(width < 768);
      if (width >= 768) {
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

  const getMainContentMargin = () => {
    if (isMobile) return '0';
    return collapsed ? '70px' : '250px';
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddCompany = async () => {
    // Validation
    if (!formData.name.trim()) {
      alert('Please enter company name');
      return;
    }
    if (!formData.contact.trim()) {
      alert('Please enter contact person');
      return;
    }
    if (!formData.phone.trim()) {
      alert('Please enter phone number');
      return;
    }
    if (!formData.email.trim()) {
      alert('Please enter email');
      return;
    }

    try {
      setLoading(true);
      console.log('Adding company:', formData);
      
      const companyData = {
        name: formData.name,
        contact: formData.contact,
        email: formData.email,
        phone: formData.phone,
        altPhone: formData.altPhone || '',
        location: formData.location || '',
        address: formData.address || '',
        gst: formData.gst || '',
        status: formData.status,
        devices: 0,
        tickets: 0,
        since: new Date().getFullYear().toString(),
        createdAt: new Date().toISOString()
      };
      
      const result = await companyService.add(companyData);
      console.log('Company added successfully:', result);
      
      await fetchCompanies();
      setShowModal(false);
      resetForm();
      alert('Company added successfully!');
    } catch (error: any) {
      console.error('Error adding company:', error);
      if (error.code === 'permission-denied') {
        alert('Permission denied. Please go to Firebase Console → Firestore → Rules and set: allow read, write: if true;');
      } else if (error.code === 'unavailable') {
        alert('Firebase service unavailable. Check your internet connection.');
      } else {
        alert(`Failed to add company: ${error.message || 'Please try again'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCompany = async () => {
    if (!selectedCompany?.id) return;
    
    // Validation
    if (!formData.name.trim()) {
      alert('Please enter company name');
      return;
    }
    if (!formData.contact.trim()) {
      alert('Please enter contact person');
      return;
    }
    if (!formData.phone.trim()) {
      alert('Please enter phone number');
      return;
    }
    if (!formData.email.trim()) {
      alert('Please enter email');
      return;
    }

    try {
      setLoading(true);
      console.log('Updating company:', selectedCompany.id, formData);
      
      await companyService.update(selectedCompany.id, {
        name: formData.name,
        contact: formData.contact,
        email: formData.email,
        phone: formData.phone,
        altPhone: formData.altPhone,
        location: formData.location,
        address: formData.address,
        gst: formData.gst,
        status: formData.status,
        updatedAt: new Date().toISOString()
      });
      
      console.log('Company updated successfully');
      await fetchCompanies();
      setSelectedCompany(null);
      setShowModal(false);
      resetForm();
      alert('Company updated successfully!');
    } catch (error: any) {
      console.error('Error updating company:', error);
      if (error.code === 'permission-denied') {
        alert('Permission denied. Please check Firebase security rules.');
      } else {
        alert(`Failed to update company: ${error.message || 'Please try again'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCompany = async (companyId: string) => {
    if (!confirm('Are you sure you want to delete this company? This action cannot be undone.\n\nAll associated devices and tickets will also be affected.')) return;
    
    try {
      setLoading(true);
      console.log('Deleting company:', companyId);
      
      await companyService.remove(companyId);
      console.log('Company deleted successfully');
      
      await fetchCompanies();
      setSelectedCompany(null);
      setShowModal(false);
      setDeleteConfirm(null);
      alert('Company deleted successfully!');
    } catch (error: any) {
      console.error('Error deleting company:', error);
      if (error.code === 'permission-denied') {
        alert('Permission denied. Please check Firebase security rules.');
      } else {
        alert(`Failed to delete company: ${error.message || 'Please try again'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      contact: '',
      email: '',
      phone: '',
      altPhone: '',
      location: '',
      address: '',
      gst: '',
      status: 'Active',
      devices: 0,
      tickets: 0,
      since: new Date().getFullYear().toString()
    });
    setIsEditing(false);
    setSelectedCompany(null);
  };

  const openEditModal = (company: any) => {
    setSelectedCompany(company);
    setFormData({
      name: company.name || '',
      contact: company.contact || '',
      email: company.email || '',
      phone: company.phone || '',
      altPhone: company.altPhone || '',
      location: company.location || '',
      address: company.address || '',
      gst: company.gst || '',
      status: company.status || 'Active',
      devices: company.devices || 0,
      tickets: company.tickets || 0,
      since: company.since || new Date().getFullYear().toString()
    });
    setIsEditing(true);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedCompany(null);
    setIsEditing(false);
    resetForm();
  };

  // ============== MOBILE SPECIFIC COMPONENTS ==============
  
  // Mobile Sidebar
  const MobileSidebar = () => (
    <>
      {mobileSidebarOpen && (
        <div 
          style={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            background: 'rgba(0,0,0,0.5)', 
            zIndex: 1000 
          }} 
          onClick={() => setMobileSidebarOpen(false)} 
        />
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
              background: item.path === '/companies' ? '#334155' : 'transparent',
              borderLeft: item.path === '/companies' ? '4px solid #3b82f6' : '4px solid transparent',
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
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Companies</h3>
        </div>
      </div>
      <button onClick={() => {
        resetForm();
        setShowModal(true);
      }} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '12px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', minHeight: '44px' }}>+ Add</button>
    </div>
  );

  // Mobile Company Card with Icons at Top Right
  const MobileCompanyCard = ({ company }: { company: any }) => (
    <div
      style={{
        background: 'white',
        borderRadius: '16px',
        padding: '14px',
        marginBottom: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        border: '1px solid #f0f0f0',
        width: '100%',
        boxSizing: 'border-box',
        position: 'relative'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '15px', fontWeight: 'bold', marginBottom: '2px' }}>{company.name}</div>
          <div style={{ fontSize: '10px', color: '#3b82f6' }}>GST: {company.gst || 'N/A'}</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openEditModal(company);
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
              handleDeleteCompany(company.id);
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

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
        <span style={{
          background: company.status === 'Active' ? '#dcfce7' : '#fee2e2',
          color: company.status === 'Active' ? '#166534' : '#991b1b',
          padding: '4px 10px',
          borderRadius: '20px',
          fontSize: '11px',
          fontWeight: '600'
        }}>
          {company.status}
        </span>
      </div>

      <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '10px', marginTop: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <span style={{ fontSize: '12px' }}>👤</span>
          <span style={{ fontSize: '13px', fontWeight: '500' }}>{company.contact}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <span style={{ fontSize: '12px' }}>📞</span>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>{company.phone}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px' }}>📍</span>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>{company.location || 'N/A'}</span>
        </div>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-around',
        paddingTop: '10px',
        marginTop: '10px',
        borderTop: '1px solid #e5e7eb'
      }}>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>{company.devices || 0}</div>
          <div style={{ fontSize: '10px', color: '#9ca3af' }}>Devices</div>
        </div>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#f59e0b' }}>{company.tickets || 0}</div>
          <div style={{ fontSize: '10px', color: '#9ca3af' }}>Tickets</div>
        </div>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#10b981' }}>{company.since}</div>
          <div style={{ fontSize: '10px', color: '#9ca3af' }}>Since</div>
        </div>
      </div>
    </div>
  );

  // ============== DESKTOP SPECIFIC COMPONENTS ==============
  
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
            <h3 style={{ margin: 0, color: 'white', fontSize: '16px' }}>Access computer</h3>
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
            background: item.path === '/companies' ? '#334155' : 'transparent',
            borderLeft: item.path === '/companies' ? '4px solid #3b82f6' : '4px solid transparent'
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

  // Desktop Company Card with Icons at Top Right
  const DesktopCompanyCard = ({ company }: { company: any }) => (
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ margin: '0 0 5px 0', fontSize: '16px', fontWeight: 'bold' }}>{company.name}</h3>
          <p style={{ margin: 0, color: '#3b82f6', fontSize: '12px' }}>GST: {company.gst || 'N/A'}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openEditModal(company);
            }}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '6px',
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
            title="Edit Company"
          >
            ✏️
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteCompany(company.id);
            }}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '6px',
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
            title="Delete Company"
          >
            🗑️
          </button>
        </div>
      </div>

      <div style={{ marginTop: '12px' }}>
        <span style={{
          background: company.status === 'Active' ? '#dcfce7' : '#fee2e2',
          color: company.status === 'Active' ? '#166534' : '#991b1b',
          padding: '4px 12px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: '500'
        }}>
          {company.status}
        </span>
      </div>

      <div style={{ marginTop: '15px', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span>👤</span>
          <span style={{ fontSize: '14px', fontWeight: '500' }}>{company.contact}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span>📧</span>
          <span style={{ fontSize: '13px', color: '#3b82f6' }}>{company.email}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>📞</span>
          <span style={{ fontSize: '13px' }}>{company.phone}</span>
        </div>
      </div>

      <div style={{ marginTop: '15px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
          <span>📍</span>
          <span style={{ fontSize: '13px', fontWeight: '500' }}>{company.location || 'N/A'}</span>
        </div>
        <div style={{ marginLeft: '22px', fontSize: '12px', color: '#6b7280' }}>{company.address || 'N/A'}</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '15px', marginTop: '15px', borderTop: '1px solid #e5e7eb' }}>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3b82f6' }}>{company.devices || 0}</div>
          <div style={{ fontSize: '11px', color: '#9ca3af' }}>Devices</div>
        </div>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f59e0b' }}>{company.tickets || 0}</div>
          <div style={{ fontSize: '11px', color: '#9ca3af' }}>Tickets</div>
        </div>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#10b981' }}>{company.since}</div>
          <div style={{ fontSize: '11px', color: '#9ca3af' }}>Since</div>
        </div>
      </div>
    </div>
  );

  if (loading && companies.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading companies...</div>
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
            {/* Stats Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px',
              marginBottom: '20px'
            }}>
              <div style={{ background: 'white', padding: '14px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>{stats.total}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Total Companies</div>
              </div>
              <div style={{ background: 'white', padding: '14px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>{stats.active}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Active</div>
              </div>
              <div style={{ background: 'white', padding: '14px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>{stats.devices}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Devices</div>
              </div>
              <div style={{ background: 'white', padding: '14px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f59e0b' }}>{stats.tickets}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>Tickets</div>
              </div>
            </div>

            {/* Search Bar */}
            <div style={{
              background: 'white',
              padding: '12px',
              borderRadius: '16px',
              marginBottom: '20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}>
              <input
                type="text"
                placeholder="🔍 Search companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '15px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  background: '#f9fafb'
                }}
              />
            </div>

            {/* Companies List */}
            <div style={{ width: '100%' }}>
              {filteredCompanies.map((company) => (
                <MobileCompanyCard key={company.id} company={company} />
              ))}
              {filteredCompanies.length === 0 && !loading && (
                <div style={{ textAlign: 'center', padding: '50px 20px', background: 'white', borderRadius: '16px', color: '#6b7280' }}>
                  No companies found
                </div>
              )}
            </div>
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
              <h1 style={{ margin: 0, fontSize: '24px', color: '#1f2937' }}>Companies</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <button style={{ background: '#f3f4f6', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '8px', borderRadius: '50%', width: '40px', height: '40px' }}>🔔</button>
                <button onClick={() => {
                  resetForm();
                  setShowModal(true);
                }} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>+ Add Company</button>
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
              {/* Stats Cards */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '20px',
                marginBottom: '30px',
                width: '100%'
              }}>
                <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#3b82f6' }}>{stats.total}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>Total Companies</div>
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>{stats.active}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>Active</div>
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#3b82f6' }}>{stats.devices}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>Devices</div>
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f59e0b' }}>{stats.tickets}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '4px' }}>Tickets</div>
                </div>
              </div>

              {/* Search Bar */}
              <div style={{
                background: 'white',
                padding: '20px',
                borderRadius: '16px',
                marginBottom: '30px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
              }}>
                <input
                  type="text"
                  placeholder="Search companies by name, contact, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    background: '#f9fafb'
                  }}
                />
              </div>

              {/* Companies Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '20px',
                width: '100%',
                boxSizing: 'border-box'
              }}>
                {filteredCompanies.map((company) => (
                  <DesktopCompanyCard key={company.id} company={company} />
                ))}
                {filteredCompanies.length === 0 && !loading && (
                  <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '16px', color: '#6b7280', gridColumn: '1/-1' }}>
                    No companies found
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

      {/* Add/Edit Company Modal */}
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
            maxWidth: '500px',
            maxHeight: '80vh',
            overflow: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: isMobile ? '18px' : '20px', fontWeight: 'bold' }}>
              {isEditing ? 'Edit Company' : 'Add Company'}
            </h2>
            
            <input
              type="text"
              name="name"
              placeholder="Company Name *"
              value={formData.name}
              onChange={handleInputChange}
              style={{ width: '100%', padding: isMobile ? '12px' : '14px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px', fontSize: isMobile ? '14px' : '15px', boxSizing: 'border-box' }}
              required
            />
            <input
              type="text"
              name="contact"
              placeholder="Contact Person *"
              value={formData.contact}
              onChange={handleInputChange}
              style={{ width: '100%', padding: isMobile ? '12px' : '14px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px', fontSize: isMobile ? '14px' : '15px', boxSizing: 'border-box' }}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number *"
              value={formData.phone}
              onChange={handleInputChange}
              style={{ width: '100%', padding: isMobile ? '12px' : '14px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px', fontSize: isMobile ? '14px' : '15px', boxSizing: 'border-box' }}
              required
            />
            <input
              type="text"
              name="altPhone"
              placeholder="Alternate Phone (Optional)"
              value={formData.altPhone}
              onChange={handleInputChange}
              style={{ width: '100%', padding: isMobile ? '12px' : '14px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px', fontSize: isMobile ? '14px' : '15px', boxSizing: 'border-box' }}
            />
            <input
              type="email"
              name="email"
              placeholder="Email *"
              value={formData.email}
              onChange={handleInputChange}
              style={{ width: '100%', padding: isMobile ? '12px' : '14px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px', fontSize: isMobile ? '14px' : '15px', boxSizing: 'border-box' }}
              required
            />
            <input
              type="text"
              name="location"
              placeholder="City/Location"
              value={formData.location}
              onChange={handleInputChange}
              style={{ width: '100%', padding: isMobile ? '12px' : '14px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px', fontSize: isMobile ? '14px' : '15px', boxSizing: 'border-box' }}
            />
            <textarea
              name="address"
              placeholder="Full Address"
              value={formData.address}
              onChange={handleInputChange}
              rows={3}
              style={{ width: '100%', padding: isMobile ? '12px' : '14px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px', fontSize: isMobile ? '14px' : '15px', boxSizing: 'border-box', fontFamily: 'inherit' }}
            />
            <input
              type="text"
              name="gst"
              placeholder="GST Number"
              value={formData.gst}
              onChange={handleInputChange}
              style={{ width: '100%', padding: isMobile ? '12px' : '14px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '12px', fontSize: isMobile ? '14px' : '15px', boxSizing: 'border-box' }}
            />
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              style={{ width: '100%', padding: isMobile ? '12px' : '14px', border: '1px solid #e5e7eb', borderRadius: '12px', marginBottom: '20px', fontSize: isMobile ? '14px' : '15px', boxSizing: 'border-box', background: 'white' }}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button onClick={closeModal} style={{ padding: isMobile ? '10px 16px' : '12px 20px', background: '#f3f4f6', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: isMobile ? '14px' : '15px' }}>
                Cancel
              </button>
              {isEditing && selectedCompany?.id && (
                <button 
                  onClick={() => handleDeleteCompany(selectedCompany.id)} 
                  style={{ padding: isMobile ? '10px 20px' : '12px 24px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: isMobile ? '14px' : '15px', fontWeight: '500' }}
                >
                  Delete
                </button>
              )}
              <button 
                onClick={isEditing ? handleUpdateCompany : handleAddCompany}
                disabled={loading}
                style={{ padding: isMobile ? '10px 20px' : '12px 24px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '12px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: isMobile ? '14px' : '15px', fontWeight: '500', opacity: loading ? 0.6 : 1 }}
              >
                {loading ? 'Saving...' : (isEditing ? 'Update' : 'Save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}