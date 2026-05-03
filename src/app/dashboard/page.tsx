'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ticketService, companyService, deviceService } from '../../lib/firebase-services';
import { auth } from '../../lib/firebase';

export default function DashboardPage() {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  
  // State for real data
  const [tickets, setTickets] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('Admin');
  const [userEmail, setUserEmail] = useState('admin@itasset.com');
  
  // State for stats
  const [stats, setStats] = useState({
    openToday: 0,
    pendingToday: 0,
    closedToday: 0,
    totalClosed: 0
  });
  
  const [recentTickets, setRecentTickets] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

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

  // Get current user
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setUserName(user.displayName || user.email?.split('@')[0] || 'User');
        setUserEmail(user.email || '');
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch data from Firebase
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [ticketsData, companiesData, devicesData] = await Promise.all([
        ticketService.getAll(),
        companyService.getAll(),
        deviceService.getAll()
      ]);
      
      // Transform tickets
      const transformedTickets = ticketsData.map((item: any) => ({
        id: item.documentId,
        ticketId: item.ticketId || `TKT-${item.documentId?.slice(0, 8)}`,
        company: item.company || '',
        problem: item.problem || '',
        status: item.status || 'Open',
        priority: item.priority || 'Medium',
        createdDate: item.createdDate || item.createdAt || new Date().toISOString(),
        contact: item.contact || '',
        contactPhone: item.contactPhone || ''
      }));
      setTickets(transformedTickets);
      
      // Transform companies
      const transformedCompanies = companiesData.map((item: any) => ({
        id: item.documentId,
        name: item.name || '',
        contact: item.contact || '',
        location: item.location || ''
      }));
      setCompanies(transformedCompanies);
      
      // Transform devices
      const transformedDevices = devicesData.map((item: any) => ({
        id: item.documentId,
        name: item.name || '',
        type: item.type || '',
        status: item.status || 'Active'
      }));
      setDevices(transformedDevices);
      
      // Calculate stats from real data
      const today = new Date().toDateString();
      const todayTickets = transformedTickets.filter(t => {
        const ticketDate = new Date(t.createdDate).toDateString();
        return ticketDate === today;
      });
      
      const openToday = todayTickets.filter(t => t.status === 'Open').length;
      const pendingToday = todayTickets.filter(t => t.status === 'In Progress').length;
      const closedToday = todayTickets.filter(t => t.status === 'Closed').length;
      const totalClosed = transformedTickets.filter(t => t.status === 'Closed').length;
      
      setStats({
        openToday,
        pendingToday,
        closedToday,
        totalClosed
      });
      
      // Get recent tickets (last 5)
      const recent = [...transformedTickets]
        .sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime())
        .slice(0, 5);
      setRecentTickets(recent);
      
      // Generate recent activities from tickets
      const activities = transformedTickets
        .sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime())
        .slice(0, 5)
        .map(ticket => {
          let activityText = '';
          let icon = '🟡';
          let color = '#f59e0b';
          
          if (ticket.status === 'Open') {
            activityText = `New ticket created ${ticket.ticketId}`;
            icon = '🟡';
            color = '#f59e0b';
          } else if (ticket.status === 'Closed') {
            activityText = `Ticket ${ticket.ticketId} resolved`;
            icon = '✅';
            color = '#10b981';
          } else if (ticket.status === 'In Progress') {
            activityText = `Ticket ${ticket.ticketId} is in progress`;
            icon = '⏳';
            color = '#3b82f6';
          } else {
            activityText = `Ticket ${ticket.ticketId} updated`;
            icon = '📝';
            color = '#8b5cf6';
          }
          
          const timeAgo = getTimeAgo(new Date(ticket.createdDate));
          
          return {
            text: activityText,
            time: timeAgo,
            icon,
            color
          };
        });
      
      setRecentActivities(activities);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get time ago
  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return Math.floor(seconds) + ' seconds ago';
  };

  const menuItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/companies', icon: '🏢', label: 'Companies' },
    { path: '/devices', icon: '💻', label: 'Devices' },
    { path: '/tickets', icon: '🎫', label: 'Tickets' },
    { path: '/reports', icon: '📈', label: 'Reports' },
    { path: '/settings', icon: '⚙️', label: 'Settings' },
  ];

  const statCards = [
    { 
      title: 'Open Today', 
      value: stats.openToday, 
      icon: '🟡', 
      color: '#f59e0b',
      bgColor: '#fef3c7',
      change: 'New tickets today'
    },
    { 
      title: 'In Progress', 
      value: stats.pendingToday, 
      icon: '⏳', 
      color: '#3b82f6',
      bgColor: '#dbeafe',
      change: 'Being worked on'
    },
    { 
      title: 'Closed Today', 
      value: stats.closedToday, 
      icon: '✅', 
      color: '#10b981',
      bgColor: '#d1fae5',
      change: 'Resolved today'
    },
    { 
      title: 'Total Closed', 
      value: stats.totalClosed, 
      icon: '📊', 
      color: '#8b5cf6',
      bgColor: '#ede9fe',
      change: 'All time closed'
    },
  ];

  const getMainContentMargin = () => {
    if (isMobile) return '0';
    return collapsed ? '70px' : '250px';
  };

  // Get status color for tickets
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Open': return { bg: '#fef3c7', color: '#92400e' };
      case 'In Progress': return { bg: '#dbeafe', color: '#1e40af' };
      case 'Closed': return { bg: '#d1fae5', color: '#166534' };
      default: return { bg: '#f3f4f6', color: '#6b7280' };
    }
  };

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'High': return { bg: '#fee2e2', color: '#991b1b' };
      case 'Medium': return { bg: '#fef3c7', color: '#92400e' };
      case 'Low': return { bg: '#d1fae5', color: '#166534' };
      default: return { bg: '#f3f4f6', color: '#6b7280' };
    }
  };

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
            <div style={{ width: '50px', height: '50px', background: '#3b82f6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '18px' }}>{userName.charAt(0).toUpperCase()}</div>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{userName}</div>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>{userEmail}</div>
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
              background: item.path === '/dashboard' ? '#334155' : 'transparent',
              borderLeft: item.path === '/dashboard' ? '4px solid #3b82f6' : '4px solid transparent',
              margin: '0 8px',
              borderRadius: '8px'
            }}>
              <span style={{ fontSize: '22px', minWidth: '40px' }}>{item.icon}</span>
              <span style={{ marginLeft: '12px', fontSize: '15px' }}>{item.label}</span>
            </div>
          ))}
        </div>
        <div style={{ padding: '20px', borderTop: '1px solid #334155', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>
          <div>© 2026 Dcodes tech</div>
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
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Dashboard</h3>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button style={{ background: '#f3f4f6', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '8px', borderRadius: '50%', width: '40px', height: '40px', position: 'relative' }}>
          🔔
          <span style={{ position: 'absolute', top: '2px', right: '2px', width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%' }}></span>
        </button>
        <div style={{ width: '40px', height: '40px', background: '#3b82f6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '16px' }}>{userName.charAt(0).toUpperCase()}</div>
      </div>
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
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '12px' : '12px 20px',
            cursor: 'pointer',
            background: item.path === '/dashboard' ? '#334155' : 'transparent',
            borderLeft: item.path === '/dashboard' ? '4px solid #3b82f6' : '4px solid transparent'
          }}>
            <span style={{ fontSize: '20px', minWidth: '30px' }}>{item.icon}</span>
            {!collapsed && <span style={{ marginLeft: '10px' }}>{item.label}</span>}
          </div>
        ))}
      </div>
      {!collapsed && (
        <div style={{ position: 'absolute', bottom: 0, width: '100%', padding: '20px', borderTop: '1px solid #334155', background: '#1e293b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', background: '#3b82f6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>{userName.charAt(0).toUpperCase()}</div>
            <div><div style={{ fontWeight: 'bold' }}>{userName}</div><div style={{ fontSize: '12px', color: '#94a3b8' }}>{userEmail}</div></div>
          </div>
        </div>
      )}
    </div>
  );

  // Mobile Stats Card
  const MobileStatCard = ({ stat }: { stat: any }) => (
    <div style={{
      background: 'white',
      padding: '14px',
      borderRadius: '16px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      border: '1px solid #f0f0f0'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{
          width: '40px',
          height: '40px',
          background: stat.bgColor,
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px'
        }}>
          {stat.icon}
        </div>
        <span style={{
          background: '#f3f4f6',
          color: '#4b5563',
          padding: '2px 8px',
          borderRadius: '20px',
          fontSize: '10px',
          fontWeight: '500'
        }}>
          Today
        </span>
      </div>
      <div style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '4px', color: stat.color }}>{stat.value}</div>
      <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>{stat.title}</div>
      <div style={{ fontSize: '10px', color: '#9ca3af' }}>{stat.change}</div>
    </div>
  );

  // Mobile Recent Ticket Card
  const MobileTicketCard = ({ ticket }: { ticket: any }) => {
    const statusStyle = getStatusColor(ticket.status);
    const priorityStyle = getPriorityColor(ticket.priority);
    
    return (
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '12px',
        marginBottom: '10px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        border: '1px solid #f0f0f0'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#3b82f6' }}>{ticket.ticketId}</div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <span style={{ background: statusStyle.bg, color: statusStyle.color, padding: '2px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: '500' }}>{ticket.status}</span>
            <span style={{ background: priorityStyle.bg, color: priorityStyle.color, padding: '2px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: '500' }}>{ticket.priority}</span>
          </div>
        </div>
        <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>{ticket.company}</div>
        <div style={{ fontSize: '12px', color: '#6b7280' }}>{ticket.problem}</div>
      </div>
    );
  };

  if (loading && tickets.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading dashboard data...</div>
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
            {/* Welcome Message */}
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: '600' }}>Welcome back, {userName}! 👋</h2>
              <p style={{ margin: 0, color: '#6b7280', fontSize: '13px' }}>Here's your ticket summary for today.</p>
            </div>

            {/* Stats Grid - 2 columns on mobile */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px',
              marginBottom: '20px'
            }}>
              {statCards.map((stat, index) => (
                <MobileStatCard key={index} stat={stat} />
              ))}
            </div>

            {/* Recent Activity Section */}
            <div style={{
              background: 'white',
              padding: '16px',
              borderRadius: '16px',
              marginBottom: '20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              border: '1px solid #f0f0f0'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '600' }}>Recent Activity</h3>
                <button onClick={() => router.push('/tickets')} style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '12px', cursor: 'pointer' }}>View All →</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {recentActivities.map((activity, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '8px', height: '8px', background: activity.color, borderRadius: '50%' }}></div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', fontWeight: '500' }}>{activity.text}</div>
                      <div style={{ fontSize: '10px', color: '#9ca3af' }}>{activity.time}</div>
                    </div>
                  </div>
                ))}
                {recentActivities.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#9ca3af' }}>No recent activity</div>
                )}
              </div>
            </div>

            {/* Recent Tickets Section */}
            <div style={{
              background: 'white',
              padding: '16px',
              borderRadius: '16px',
              marginBottom: '20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              border: '1px solid #f0f0f0'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '600' }}>Recent Tickets</h3>
                <button onClick={() => router.push('/tickets')} style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '12px', cursor: 'pointer' }}>View All →</button>
              </div>
              {recentTickets.map((ticket, index) => (
                <MobileTicketCard key={index} ticket={ticket} />
              ))}
              {recentTickets.length === 0 && (
                <div style={{ textAlign: 'center', padding: '20px', color: '#9ca3af' }}>No tickets found</div>
              )}
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
              <button onClick={() => router.push('/tickets/new')} style={{
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '14px',
                borderRadius: '14px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}>
                <span>🎫</span> Create New Ticket
              </button>
              <button onClick={() => router.push('/devices')} style={{
                background: '#10b981',
                color: 'white',
                border: 'none',
                padding: '14px',
                borderRadius: '14px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}>
                <span>💻</span> Add New Device
              </button>
              <button onClick={() => router.push('/companies')} style={{
                background: '#8b5cf6',
                color: 'white',
                border: 'none',
                padding: '14px',
                borderRadius: '14px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}>
                <span>🏢</span> Add New Company
              </button>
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
              <h1 style={{ margin: 0, fontSize: '24px', color: '#1f2937' }}>Dashboard</h1>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <button style={{
                  background: '#f3f4f6',
                  border: 'none',
                  fontSize: '20px',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  🔔
                  <span style={{
                    position: 'absolute',
                    top: '5px',
                    right: '5px',
                    width: '8px',
                    height: '8px',
                    background: '#ef4444',
                    borderRadius: '50%'
                  }}></span>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    background: '#3b82f6',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '16px'
                  }}>
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{userName}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{userEmail}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop Content */}
            <div style={{ padding: '30px', flex: 1, maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
              {/* Welcome Message */}
              <div style={{ marginBottom: '25px' }}>
                <h2 style={{ margin: '0 0 5px 0', fontSize: '20px' }}>Welcome back, {userName}!</h2>
                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>Here's your ticket summary for today.</p>
              </div>

              {/* Stats Grid - 4 columns on desktop */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '20px',
                marginBottom: '30px'
              }}>
                {statCards.map((stat, index) => (
                  <div key={index} style={{
                    background: 'white',
                    padding: '24px',
                    borderRadius: '16px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                    border: '1px solid #f0f0f0',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 10px 15px rgba(0,0,0,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: stat.bgColor,
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px'
                      }}>
                        {stat.icon}
                      </div>
                      <span style={{
                        background: '#f3f4f6',
                        color: '#4b5563',
                        padding: '4px 8px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '500'
                      }}>
                        Today
                      </span>
                    </div>
                    <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '5px', color: stat.color }}>{stat.value}</div>
                    <div style={{ fontSize: '15px', fontWeight: '500', marginBottom: '5px' }}>{stat.title}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af' }}>{stat.change}</div>
                  </div>
                ))}
              </div>

              {/* Charts Section */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr',
                gap: '20px',
                marginBottom: '30px'
              }}>
                {/* Ticket Summary */}
                <div style={{
                  background: 'white',
                  padding: '24px',
                  borderRadius: '16px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                  border: '1px solid #f0f0f0'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px' }}>Ticket Summary</h3>
                    <span style={{ fontSize: '12px', color: '#9ca3af' }}>Total: {tickets.length} tickets</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '13px' }}>Open Tickets</span>
                        <span style={{ fontSize: '13px', fontWeight: 'bold' }}>{tickets.filter(t => t.status === 'Open').length}</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${(tickets.filter(t => t.status === 'Open').length / tickets.length) * 100}%`, height: '100%', background: '#f59e0b', borderRadius: '4px' }}></div>
                      </div>
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '13px' }}>In Progress</span>
                        <span style={{ fontSize: '13px', fontWeight: 'bold' }}>{tickets.filter(t => t.status === 'In Progress').length}</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${(tickets.filter(t => t.status === 'In Progress').length / tickets.length) * 100}%`, height: '100%', background: '#3b82f6', borderRadius: '4px' }}></div>
                      </div>
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '13px' }}>Closed Tickets</span>
                        <span style={{ fontSize: '13px', fontWeight: 'bold' }}>{tickets.filter(t => t.status === 'Closed').length}</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: '#f3f4f6', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${(tickets.filter(t => t.status === 'Closed').length / tickets.length) * 100}%`, height: '100%', background: '#10b981', borderRadius: '4px' }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div style={{
                  background: 'white',
                  padding: '24px',
                  borderRadius: '16px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                  border: '1px solid #f0f0f0'
                }}>
                  <h3 style={{ margin: '0 0 20px 0', fontSize: '16px' }}>Recent Activity</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {recentActivities.map((activity, index) => (
                      <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '8px', height: '8px', background: activity.color, borderRadius: '50%' }}></div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '13px', fontWeight: '500' }}>{activity.text}</div>
                          <div style={{ fontSize: '11px', color: '#9ca3af' }}>{activity.time}</div>
                        </div>
                      </div>
                    ))}
                    {recentActivities.length === 0 && (
                      <div style={{ textAlign: 'center', padding: '20px', color: '#9ca3af' }}>No recent activity</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Tickets Table */}
              <div style={{
                background: 'white',
                padding: '24px',
                borderRadius: '16px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                border: '1px solid #f0f0f0',
                marginBottom: '30px',
                overflowX: 'auto'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px' }}>Recent Tickets</h3>
                  <button onClick={() => router.push('/tickets')} style={{
                    background: 'none',
                    border: 'none',
                    color: '#3b82f6',
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}>
                    View All →
                  </button>
                </div>
                
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #f0f0f0' }}>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>Ticket ID</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>Company</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>Problem</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>Status</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: '#6b7280', fontSize: '12px', fontWeight: '600' }}>Priority</th>
                     </tr>
                  </thead>
                  <tbody>
                    {recentTickets.map((ticket, index) => {
                      const statusStyle = getStatusColor(ticket.status);
                      const priorityStyle = getPriorityColor(ticket.priority);
                      return (
                        <tr key={index} style={{ borderBottom: '1px solid #f0f0f0', cursor: 'pointer' }} onClick={() => router.push(`/tickets?id=${ticket.id}`)}>
                          <td style={{ padding: '12px', fontSize: '13px', fontWeight: '500', color: '#3b82f6' }}>{ticket.ticketId}</td>
                          <td style={{ padding: '12px', fontSize: '13px' }}>{ticket.company}</td>
                          <td style={{ padding: '12px', fontSize: '13px' }}>{ticket.problem}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{ background: statusStyle.bg, color: statusStyle.color, padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '500' }}>{ticket.status}</span>
                          </td>
                          <td style={{ padding: '12px' }}>
                            <span style={{ background: priorityStyle.bg, color: priorityStyle.color, padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '500' }}>{ticket.priority}</span>
                          </td>
                        </tr>
                      );
                    })}
                    {recentTickets.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>No tickets found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Quick Actions */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '20px'
              }}>
                <button onClick={() => router.push('/tickets/new')} style={{
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  padding: '15px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                  <span>🎫</span> Create New Ticket
                </button>
                <button onClick={() => router.push('/devices')} style={{
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  padding: '15px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                  <span>💻</span> Add New Device
                </button>
                <button onClick={() => router.push('/companies')} style={{
                  background: '#8b5cf6',
                  color: 'white',
                  border: 'none',
                  padding: '15px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'transform 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                  <span>🏢</span> Add New Company
                </button>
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
              © {new Date().getFullYear()} Dcodes tech Manager. All rights reserved.
            </div>
          </div>
        </div>
      )}
    </>
  );
}