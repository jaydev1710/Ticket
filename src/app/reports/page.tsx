'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ticketService, companyService, deviceService } from '../../lib/firebase-services';
import * as XLSX from 'xlsx';

export default function ReportsPage() {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [reportType, setReportType] = useState('overview');
  const [dateRange, setDateRange] = useState('month');
  const [isMobile, setIsMobile] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  
  // State for real data
  const [tickets, setTickets] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Computed report data
  const [reportData, setReportData] = useState({
    ticketSummary: {
      total: 0,
      open: 0,
      inProgress: 0,
      closed: 0,
      avgResolutionTime: '0h',
      slaCompliance: '0%',
      customerSatisfaction: '0/5'
    },
    monthlyData: [] as any[],
    topCompanies: [] as any[],
    technicianPerformance: [] as any[],
    categoryBreakdown: [] as any[],
    priorityBreakdown: [] as any[],
    revenueData: [] as any[]
  });

  // Fetch all data from Firebase
  useEffect(() => {
    fetchReportsData();
  }, []);

  const fetchReportsData = async () => {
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
        companyId: item.companyId || '',
        problem: item.problem || '',
        description: item.description || '',
        status: item.status || 'Open',
        priority: item.priority || 'Medium',
        category: item.category || 'Other',
        createdDate: item.createdDate || item.createdAt || new Date().toISOString(),
        resolvedDate: item.resolvedDate || null,
        assignedTo: item.assignedTo || 'Unassigned',
        contact: item.contact || '',
        contactPhone: item.contactPhone || '',
        resolution: item.resolution || '',
        createdAt: item.createdAt
      }));
      setTickets(transformedTickets);
      
      // Transform companies
      const transformedCompanies = companiesData.map((item: any) => ({
        id: item.documentId,
        name: item.name || '',
        contact: item.contact || '',
        email: item.email || '',
        phone: item.phone || '',
        location: item.location || '',
        status: item.status || 'Active',
        devices: item.devices || 0,
        tickets: item.tickets || 0
      }));
      setCompanies(transformedCompanies);
      
      // Transform devices
      const transformedDevices = devicesData.map((item: any) => ({
        id: item.documentId,
        name: item.name || '',
        type: item.type || 'Other',
        brand: item.brand || '',
        model: item.model || '',
        serialNumber: item.serialNumber || '',
        company: item.companyName || '',
        companyId: item.companyId || '',
        status: item.status || 'Active',
        assignedTo: item.assignedTo || 'Unassigned'
      }));
      setDevices(transformedDevices);
      
      // Calculate report data
      calculateReportData(transformedTickets, transformedCompanies, transformedDevices);
      
    } catch (error) {
      console.error('Error fetching reports data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const calculateReportData = (ticketsData: any[], companiesData: any[], devicesData: any[]) => {
    // Ticket Summary
    const openTickets = ticketsData.filter(t => t.status === 'Open').length;
    const inProgressTickets = ticketsData.filter(t => t.status === 'In Progress').length;
    const closedTickets = ticketsData.filter(t => t.status === 'Closed').length;
    
    // Calculate average resolution time (in hours)
    let totalResolutionTime = 0;
    let resolvedCount = 0;
    ticketsData.forEach(ticket => {
      if (ticket.status === 'Closed' && ticket.createdDate && ticket.resolvedDate) {
        const created = new Date(ticket.createdDate);
        const resolved = new Date(ticket.resolvedDate);
        const hoursDiff = (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
        totalResolutionTime += hoursDiff;
        resolvedCount++;
      }
    });
    const avgResolutionTime = resolvedCount > 0 ? `${(totalResolutionTime / resolvedCount).toFixed(1)}h` : 'N/A';
    
    // Calculate SLA compliance (assuming 24hr resolution target)
    const slaLessThan24hr = ticketsData.filter(t => {
      if (t.status === 'Closed' && t.createdDate && t.resolvedDate) {
        const created = new Date(t.createdDate);
        const resolved = new Date(t.resolvedDate);
        return (resolved.getTime() - created.getTime()) <= 24 * 60 * 60 * 1000;
      }
      return false;
    }).length;
    const slaCompliance = closedTickets > 0 ? `${Math.round((slaLessThan24hr / closedTickets) * 100)}%` : '0%';
    
    // Monthly data (last 6 months)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = months.slice(0, 6).map((month, index) => {
      const monthTickets = ticketsData.filter(t => {
        const date = new Date(t.createdDate);
        return date.getMonth() === index;
      });
      const monthResolved = monthTickets.filter(t => t.status === 'Closed').length;
      return {
        month,
        tickets: monthTickets.length,
        resolved: monthResolved,
        pending: monthTickets.length - monthResolved
      };
    });
    
    // Top companies by tickets
    const companyTicketCount: { [key: string]: { name: string, tickets: number, resolved: number } } = {};
    ticketsData.forEach(ticket => {
      const companyName = ticket.company || 'Unknown';
      if (!companyTicketCount[companyName]) {
        companyTicketCount[companyName] = { name: companyName, tickets: 0, resolved: 0 };
      }
      companyTicketCount[companyName].tickets++;
      if (ticket.status === 'Closed') {
        companyTicketCount[companyName].resolved++;
      }
    });
    const topCompanies = Object.values(companyTicketCount)
      .sort((a, b) => b.tickets - a.tickets)
      .slice(0, 5)
      .map(c => ({
        name: c.name,
        tickets: c.tickets,
        resolved: c.resolved,
        satisfaction: '4.5'
      }));
    
    // Technician performance
    const techPerformance: { [key: string]: { name: string, assigned: number, resolved: number, totalTime: number } } = {};
    ticketsData.forEach(ticket => {
      const techName = ticket.assignedTo || 'Unassigned';
      if (techName !== 'Unassigned') {
        if (!techPerformance[techName]) {
          techPerformance[techName] = { name: techName, assigned: 0, resolved: 0, totalTime: 0 };
        }
        techPerformance[techName].assigned++;
        if (ticket.status === 'Closed') {
          techPerformance[techName].resolved++;
          if (ticket.createdDate && ticket.resolvedDate) {
            const created = new Date(ticket.createdDate);
            const resolved = new Date(ticket.resolvedDate);
            techPerformance[techName].totalTime += (resolved.getTime() - created.getTime()) / (1000 * 60 * 60);
          }
        }
      }
    });
    const technicianPerformance = Object.values(techPerformance)
      .map(tech => ({
        name: tech.name,
        assigned: tech.assigned,
        resolved: tech.resolved,
        avgTime: tech.resolved > 0 ? `${(tech.totalTime / tech.resolved).toFixed(1)}h` : 'N/A',
        satisfaction: '4.7'
      }))
      .slice(0, 5);
    
    // Category breakdown
    const categories: { [key: string]: number } = {};
    ticketsData.forEach(ticket => {
      const category = ticket.category || 'Other';
      categories[category] = (categories[category] || 0) + 1;
    });
    const totalTickets = ticketsData.length;
    const categoryBreakdown = Object.entries(categories).map(([category, count]) => ({
      category,
      count,
      percentage: Math.round((count / totalTickets) * 100)
    })).sort((a, b) => b.count - a.count);
    
    // Priority breakdown
    const priorities: { [key: string]: number } = {};
    ticketsData.forEach(ticket => {
      const priority = ticket.priority || 'Medium';
      priorities[priority] = (priorities[priority] || 0) + 1;
    });
    const priorityBreakdown = Object.entries(priorities).map(([priority, count]) => ({
      priority,
      count,
      percentage: Math.round((count / totalTickets) * 100)
    }));
    
    // Revenue data (mock for now - would come from actual financial data)
    const revenueData = months.slice(0, 6).map((month, index) => ({
      month,
      amc: 45000 + (index * 3000),
      service: 28000 + (index * 2000),
      total: 73000 + (index * 5000)
    }));
    
    setReportData({
      ticketSummary: {
        total: ticketsData.length,
        open: openTickets,
        inProgress: inProgressTickets,
        closed: closedTickets,
        avgResolutionTime,
        slaCompliance,
        customerSatisfaction: '4.5/5'
      },
      monthlyData,
      topCompanies,
      technicianPerformance,
      categoryBreakdown,
      priorityBreakdown,
      revenueData
    });
  };

  // Export to Excel function
  const exportToExcel = () => {
    try {
      let dataToExport: any[] = [];
      let sheetName = '';
      
      // Prepare data based on current report type
      switch (reportType) {
        case 'overview':
          sheetName = 'Overview_Report';
          dataToExport = [
            { Metric: 'Total Tickets', Value: reportData.ticketSummary.total },
            { Metric: 'Open Tickets', Value: reportData.ticketSummary.open },
            { Metric: 'In Progress Tickets', Value: reportData.ticketSummary.inProgress },
            { Metric: 'Closed Tickets', Value: reportData.ticketSummary.closed },
            { Metric: 'Average Resolution Time', Value: reportData.ticketSummary.avgResolutionTime },
            { Metric: 'SLA Compliance', Value: reportData.ticketSummary.slaCompliance },
            { Metric: 'Customer Satisfaction', Value: reportData.ticketSummary.customerSatisfaction },
            ...reportData.categoryBreakdown.map(cat => ({ Metric: `Category - ${cat.category}`, Value: `${cat.count} (${cat.percentage}%)` })),
            ...reportData.priorityBreakdown.map(pri => ({ Metric: `Priority - ${pri.priority}`, Value: `${pri.count} (${pri.percentage}%)` }))
          ];
          break;
          
        case 'tickets':
          sheetName = 'Tickets_Report';
          dataToExport = reportData.topCompanies.map(company => ({
            'Company': company.name,
            'Total Tickets': company.tickets,
            'Resolved': company.resolved,
            'Resolution Rate': `${Math.round((company.resolved / company.tickets) * 100)}%`,
            'Satisfaction Score': company.satisfaction
          }));
          break;
          
        case 'performance':
          sheetName = 'Performance_Report';
          dataToExport = reportData.technicianPerformance.map(tech => ({
            'Technician': tech.name,
            'Assigned Tickets': tech.assigned,
            'Resolved Tickets': tech.resolved,
            'Resolution Rate': `${Math.round((tech.resolved / tech.assigned) * 100)}%`,
            'Average Time': tech.avgTime,
            'Rating': tech.satisfaction
          }));
          break;
          
        case 'financial':
          sheetName = 'Financial_Report';
          dataToExport = reportData.revenueData.map(data => ({
            'Month': data.month,
            'AMC Revenue (₹)': data.amc,
            'Service Revenue (₹)': data.service,
            'Total Revenue (₹)': data.total
          }));
          break;
          
        default:
          sheetName = 'Report';
          dataToExport = [];
      }
      
      // Create worksheet
      const ws = XLSX.utils.json_to_sheet(dataToExport);
      
      // Auto-size columns (optional)
      const colWidths = Object.keys(dataToExport[0] || {}).map(key => ({ wch: Math.max(key.length, 15) }));
      ws['!cols'] = colWidths;
      
      // Create workbook
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
      
      // Add summary sheet for overview
      if (reportType === 'overview') {
        const monthlyWs = XLSX.utils.json_to_sheet(reportData.monthlyData);
        XLSX.utils.book_append_sheet(wb, monthlyWs, 'Monthly_Trend');
      }
      
      // Generate filename with current date
      const date = new Date();
      const dateStr = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
      const fileName = `${sheetName}_${dateStr}.xlsx`;
      
      // Export file
      XLSX.writeFile(wb, fileName);
      
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export report. Please try again.');
    }
  };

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

  const getMainContentMargin = () => {
    if (isMobile) return '0';
    return collapsed ? '70px' : '250px';
  };

  // Mobile Metric Card
  const MobileMetricCard = ({ title, value, color, change, icon, bgColor }: any) => (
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
          background: bgColor,
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px'
        }}>
          {icon}
        </div>
        <span style={{ fontSize: '10px', color: '#666', background: '#f3f4f6', padding: '2px 8px', borderRadius: '12px' }}>Today</span>
      </div>
      <div style={{ fontSize: '24px', fontWeight: 'bold', color: color, marginBottom: '4px' }}>{value}</div>
      <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>{title}</div>
      <div style={{ fontSize: '10px', color: '#9ca3af' }}>{change}</div>
    </div>
  );

  // Mobile Category Item
  const MobileCategoryItem = ({ category, count, percentage }: any) => (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
        <span>{category}</span>
        <span>{count} ({percentage}%)</span>
      </div>
      <div style={{ width: '100%', height: '6px', background: '#f0f0f0', borderRadius: '4px' }}>
        <div style={{ width: `${percentage}%`, height: '6px', background: '#3b82f6', borderRadius: '4px' }}></div>
      </div>
    </div>
  );

  // Mobile Priority Item
  const MobilePriorityItem = ({ priority, count, percentage }: any) => {
    const color = priority === 'High' ? '#ef4444' : priority === 'Medium' ? '#f59e0b' : '#10b981';
    return (
      <div style={{ marginBottom: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
          <span style={{ color }}>{priority}</span>
          <span>{count} ({percentage}%)</span>
        </div>
        <div style={{ width: '100%', height: '6px', background: '#f0f0f0', borderRadius: '4px' }}>
          <div style={{ width: `${percentage}%`, height: '6px', background: color, borderRadius: '4px' }}></div>
        </div>
      </div>
    );
  };

  // Mobile Company Card
  const MobileCompanyCard = ({ company }: any) => (
    <div style={{
      background: 'white',
      padding: '12px',
      borderRadius: '12px',
      marginBottom: '10px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
      border: '1px solid #f0f0f0'
    }}>
      <div style={{ fontWeight: '500', marginBottom: '8px', fontSize: '13px' }}>{company.name}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#666' }}>
        <span>🎫 {company.tickets} tickets</span>
        <span>✅ {company.resolved} resolved</span>
        <span>⭐ {company.satisfaction}</span>
      </div>
      <div style={{ marginTop: '8px', width: '100%', height: '4px', background: '#f0f0f0', borderRadius: '2px' }}>
        <div style={{ width: `${(company.resolved / company.tickets) * 100}%`, height: '4px', background: '#10b981', borderRadius: '2px' }}></div>
      </div>
    </div>
  );

  // Mobile Technician Card
  const MobileTechnicianCard = ({ tech }: any) => (
    <div style={{
      background: 'white',
      padding: '12px',
      borderRadius: '12px',
      marginBottom: '10px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
      border: '1px solid #f0f0f0'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontWeight: '500', fontSize: '13px' }}>{tech.name}</span>
        <span style={{ fontSize: '11px', color: '#f59e0b' }}>⭐ {tech.satisfaction}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', fontSize: '11px', color: '#666' }}>
        <div>📋 {tech.assigned}</div>
        <div>✅ {tech.resolved}</div>
        <div>⏱️ {tech.avgTime}</div>
      </div>
      <div style={{ marginTop: '8px', width: '100%', height: '4px', background: '#f0f0f0', borderRadius: '2px' }}>
        <div style={{ width: `${(tech.resolved / tech.assigned) * 100}%`, height: '4px', background: '#3b82f6', borderRadius: '2px' }}></div>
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
            display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '12px' : '12px 20px', cursor: 'pointer',
            background: item.path === '/reports' ? '#334155' : 'transparent',
            borderLeft: item.path === '/reports' ? '4px solid #3b82f6' : '4px solid transparent'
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
              background: item.path === '/reports' ? '#334155' : 'transparent',
              borderLeft: item.path === '/reports' ? '4px solid #3b82f6' : '4px solid transparent',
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
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#1f2937' }}>Reports</h3>
        </div>
      </div>
      <button onClick={exportToExcel} style={{ background: '#10b981', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>📥 Export</button>
    </div>
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading reports data...</div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile View */}
      {isMobile ? (
        <div style={{ minHeight: '100vh', background: '#f9fafb', display: 'flex', flexDirection: 'column' }}>
          <MobileHeader />
          <MobileSidebar />

          <div style={{ flex: 1, padding: '16px', width: '100%', boxSizing: 'border-box' }}>
            {/* Report Type Tabs */}
            <div style={{
              background: 'white', padding: '8px', borderRadius: '16px', marginBottom: '16px',
              display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}>
              {['overview', 'tickets', 'performance', 'financial'].map((type) => (
                <button key={type} onClick={() => setReportType(type)} style={{
                  padding: '10px', background: reportType === type ? '#3b82f6' : 'transparent',
                  color: reportType === type ? 'white' : '#666', border: 'none', borderRadius: '12px',
                  cursor: 'pointer', fontSize: '13px', fontWeight: reportType === type ? '600' : '400'
                }}>
                  {type === 'overview' ? 'Overview' : type === 'tickets' ? 'Tickets' : type === 'performance' ? 'Performance' : 'Financial'}
                </button>
              ))}
            </div>

            {/* Date Range */}
            <div style={{
              background: 'white', padding: '12px', borderRadius: '16px', marginBottom: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: '500' }}>Date Range:</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                  {['week', 'month', 'quarter', 'year'].map((range) => (
                    <button key={range} onClick={() => setDateRange(range)} style={{
                      padding: '8px', background: dateRange === range ? '#3b82f6' : '#f3f4f6',
                      color: dateRange === range ? 'white' : '#666', border: 'none', borderRadius: '10px',
                      cursor: 'pointer', fontSize: '12px'
                    }}>
                      {range.charAt(0).toUpperCase() + range.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Overview Report */}
            {reportType === 'overview' && (
              <div>
                {/* Metrics */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '16px' }}>
                  <MobileMetricCard title="Total Tickets" value={reportData.ticketSummary.total} color="#3b82f6" change="from all time" icon="📊" bgColor="#dbeafe" />
                  <MobileMetricCard title="Open Tickets" value={reportData.ticketSummary.open} color="#f59e0b" change={`${reportData.ticketSummary.inProgress} in progress`} icon="🟡" bgColor="#fef3c7" />
                  <MobileMetricCard title="Avg Resolution" value={reportData.ticketSummary.avgResolutionTime} color="#10b981" change="average time" icon="⏱️" bgColor="#d1fae5" />
                  <MobileMetricCard title="SLA Compliance" value={reportData.ticketSummary.slaCompliance} color="#8b5cf6" change={`CSAT: ${reportData.ticketSummary.customerSatisfaction}`} icon="✅" bgColor="#ede9fe" />
                </div>

                {/* Monthly Chart */}
                <div style={{ background: 'white', padding: '16px', borderRadius: '16px', marginBottom: '16px', overflowX: 'auto' }}>
                  <h3 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Monthly Ticket Trend</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '150px', gap: '2px', minWidth: '500px' }}>
                    {reportData.monthlyData.map((data) => (
                      <div key={data.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '2px', height: '100px', alignItems: 'flex-end' }}>
                          <div style={{ width: '30%', background: '#3b82f6', height: `${(data.tickets / 200) * 100}px`, borderRadius: '4px 4px 0 0' }}></div>
                          <div style={{ width: '30%', background: '#10b981', height: `${(data.resolved / 200) * 100}px`, borderRadius: '4px 4px 0 0' }}></div>
                        </div>
                        <span style={{ fontSize: '9px', marginTop: '5px' }}>{data.month}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '10px', height: '10px', background: '#3b82f6', borderRadius: '2px' }}></div><span style={{ fontSize: '10px' }}>Created</span></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '10px', height: '10px', background: '#10b981', borderRadius: '2px' }}></div><span style={{ fontSize: '10px' }}>Resolved</span></div>
                  </div>
                </div>

                {/* Category & Priority */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                  <div style={{ background: 'white', padding: '16px', borderRadius: '16px' }}>
                    <h3 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Tickets by Category</h3>
                    {reportData.categoryBreakdown.map((cat) => (<MobileCategoryItem key={cat.category} {...cat} />))}
                  </div>
                  <div style={{ background: 'white', padding: '16px', borderRadius: '16px' }}>
                    <h3 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Tickets by Priority</h3>
                    {reportData.priorityBreakdown.map((p) => (<MobilePriorityItem key={p.priority} {...p} />))}
                  </div>
                </div>
              </div>
            )}

            {/* Tickets Report */}
            {reportType === 'tickets' && (
              <div>
                <h3 style={{ fontSize: '14px', marginBottom: '10px' }}>Top Companies</h3>
                {reportData.topCompanies.map((company) => (<MobileCompanyCard key={company.name} company={company} />))}
                <div style={{ background: 'white', padding: '16px', borderRadius: '16px', marginTop: '16px' }}>
                  <h3 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>SLA Performance</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '12px' }}>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>{reportData.ticketSummary.slaCompliance}</div><div style={{ fontSize: '11px', color: '#666' }}>Within SLA</div></div>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ef4444' }}>{100 - parseInt(reportData.ticketSummary.slaCompliance)}%</div><div style={{ fontSize: '11px', color: '#666' }}>Breached</div></div>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#f0f0f0', borderRadius: '4px' }}>
                    <div style={{ width: reportData.ticketSummary.slaCompliance, height: '8px', background: '#10b981', borderRadius: '4px' }}></div>
                  </div>
                </div>
              </div>
            )}

            {/* Performance Report */}
            {reportType === 'performance' && (
              <div>
                <h3 style={{ fontSize: '14px', marginBottom: '10px' }}>Technician Performance</h3>
                {reportData.technicianPerformance.map((tech) => (<MobileTechnicianCard key={tech.name} tech={tech} />))}
              </div>
            )}

            {/* Financial Report */}
            {reportType === 'financial' && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ background: 'white', padding: '16px', borderRadius: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '11px', color: '#666' }}>Total Revenue (YTD)</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>₹12,45,000</div>
                    <div style={{ fontSize: '10px', color: '#10b981' }}>↑ 15.3%</div>
                  </div>
                  <div style={{ background: 'white', padding: '16px', borderRadius: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '11px', color: '#666' }}>AMC Revenue</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#3b82f6' }}>₹7,85,000</div>
                    <div style={{ fontSize: '10px', color: '#666' }}>63% of total</div>
                  </div>
                  <div style={{ background: 'white', padding: '16px', borderRadius: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '11px', color: '#666' }}>Service Revenue</div>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f59e0b' }}>₹4,60,000</div>
                    <div style={{ fontSize: '10px', color: '#666' }}>37% of total</div>
                  </div>
                </div>
                <div style={{ background: 'white', padding: '16px', borderRadius: '16px', overflowX: 'auto' }}>
                  <h3 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Monthly Revenue</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '150px', gap: '2px', minWidth: '500px' }}>
                    {reportData.revenueData.map((data) => (
                      <div key={data.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '2px', height: '100px', alignItems: 'flex-end' }}>
                          <div style={{ width: '35%', background: '#3b82f6', height: `${(data.amc / 60000) * 100}px`, borderRadius: '4px 4px 0 0' }}></div>
                          <div style={{ width: '35%', background: '#f59e0b', height: `${(data.service / 60000) * 100}px`, borderRadius: '4px 4px 0 0' }}></div>
                        </div>
                        <span style={{ fontSize: '9px', marginTop: '5px' }}>{data.month}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '10px', height: '10px', background: '#3b82f6', borderRadius: '2px' }}></div><span style={{ fontSize: '10px' }}>AMC</span></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '10px', height: '10px', background: '#f59e0b', borderRadius: '2px' }}></div><span style={{ fontSize: '10px' }}>Service</span></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{ background: 'white', padding: '12px', borderTop: '1px solid #e5e7eb', textAlign: 'center', color: '#6b7280', fontSize: '11px' }}>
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
            <div style={{ background: 'white', padding: '20px 30px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
              <h1 style={{ margin: 0, fontSize: '24px', color: '#1f2937' }}>Reports & Analytics</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <button style={{ background: '#f3f4f6', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '8px', borderRadius: '50%', width: '40px', height: '40px', position: 'relative' }}>🔔</button>
                <button onClick={exportToExcel} style={{ background: '#10b981', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>📥 Export Report</button>
              </div>
            </div>

            {/* Desktop Content */}
            <div style={{ padding: '30px', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box', flex: 1 }}>
              {/* Report Type Tabs */}
              <div style={{ background: 'white', padding: '10px', borderRadius: '16px', marginBottom: '30px', display: 'flex', gap: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                {['overview', 'tickets', 'performance', 'financial'].map((type) => (
                  <button key={type} onClick={() => setReportType(type)} style={{
                    padding: '10px 20px', background: reportType === type ? '#3b82f6' : 'transparent',
                    color: reportType === type ? 'white' : '#666', border: 'none', borderRadius: '8px',
                    cursor: 'pointer', fontSize: '14px', fontWeight: reportType === type ? '500' : 'normal', flex: 1
                  }}>{type.charAt(0).toUpperCase() + type.slice(1)} Report</button>
                ))}
              </div>

              {/* Date Range Selector */}
              <div style={{ background: 'white', padding: '20px', borderRadius: '16px', marginBottom: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>Date Range:</span>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {['week', 'month', 'quarter', 'year'].map((range) => (
                      <button key={range} onClick={() => setDateRange(range)} style={{
                        padding: '8px 16px', background: dateRange === range ? '#3b82f6' : '#f3f4f6',
                        color: dateRange === range ? 'white' : '#666', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px'
                      }}>{range.charAt(0).toUpperCase() + range.slice(1)}</button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Overview Report - Desktop */}
              {reportType === 'overview' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px' }}>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                      <div style={{ fontSize: '13px', color: '#666' }}>Total Tickets</div>
                      <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3b82f6' }}>{reportData.ticketSummary.total}</div>
                      <div style={{ fontSize: '12px', color: '#10b981' }}>from all time</div>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                      <div style={{ fontSize: '13px', color: '#666' }}>Open Tickets</div>
                      <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>{reportData.ticketSummary.open}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>{reportData.ticketSummary.inProgress} in progress</div>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                      <div style={{ fontSize: '13px', color: '#666' }}>Avg Resolution</div>
                      <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>{reportData.ticketSummary.avgResolutionTime}</div>
                      <div style={{ fontSize: '12px', color: '#10b981' }}>average time</div>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                      <div style={{ fontSize: '13px', color: '#666' }}>SLA Compliance</div>
                      <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#8b5cf6' }}>{reportData.ticketSummary.slaCompliance}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>CSAT: {reportData.ticketSummary.customerSatisfaction}</div>
                    </div>
                  </div>

                  <div style={{ background: 'white', padding: '20px', borderRadius: '16px', marginBottom: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '16px' }}>Monthly Ticket Trend</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '200px', gap: '5px' }}>
                      {reportData.monthlyData.map((data) => (
                        <div key={data.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '2px', height: '150px', alignItems: 'flex-end' }}>
                            <div style={{ width: '30%', background: '#3b82f6', height: `${(data.tickets / 200) * 150}px`, borderRadius: '4px 4px 0 0' }}></div>
                            <div style={{ width: '30%', background: '#10b981', height: `${(data.resolved / 200) * 150}px`, borderRadius: '4px 4px 0 0' }}></div>
                          </div>
                          <span style={{ fontSize: '11px', marginTop: '5px' }}>{data.month}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '15px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', background: '#3b82f6', borderRadius: '3px' }}></div><span style={{ fontSize: '12px' }}>Created</span></div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', background: '#10b981', borderRadius: '3px' }}></div><span style={{ fontSize: '12px' }}>Resolved</span></div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>Tickets by Category</h3>
                      {reportData.categoryBreakdown.map((cat) => (
                        <div key={cat.category} style={{ marginBottom: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '5px' }}><span>{cat.category}</span><span>{cat.count} ({cat.percentage}%)</span></div>
                          <div style={{ width: '100%', height: '8px', background: '#f0f0f0', borderRadius: '4px' }}><div style={{ width: `${cat.percentage}%`, height: '8px', background: '#3b82f6', borderRadius: '4px' }}></div></div>
                        </div>
                      ))}
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                      <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>Tickets by Priority</h3>
                      {reportData.priorityBreakdown.map((p) => (
                        <div key={p.priority} style={{ marginBottom: '15px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '5px' }}>
                            <span style={{ color: p.priority === 'High' ? '#ef4444' : p.priority === 'Medium' ? '#f59e0b' : '#10b981' }}>{p.priority}</span>
                            <span>{p.count} ({p.percentage}%)</span>
                          </div>
                          <div style={{ width: '100%', height: '8px', background: '#f0f0f0', borderRadius: '4px' }}>
                            <div style={{ width: `${p.percentage}%`, height: '8px', background: p.priority === 'High' ? '#ef4444' : p.priority === 'Medium' ? '#f59e0b' : '#10b981', borderRadius: '4px' }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Tickets Report - Desktop */}
              {reportType === 'tickets' && (
                <div>
                  <div style={{ background: 'white', padding: '20px', borderRadius: '16px', marginBottom: '20px', overflowX: 'auto', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>Top Companies by Tickets</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '500px' }}>
                      <thead><tr style={{ borderBottom: '2px solid #f0f0f0' }}>
                        <th style={{ textAlign: 'left', padding: '10px', fontSize: '12px', color: '#666' }}>Company</th>
                        <th style={{ textAlign: 'center', padding: '10px', fontSize: '12px', color: '#666' }}>Tickets</th>
                        <th style={{ textAlign: 'center', padding: '10px', fontSize: '12px', color: '#666' }}>Resolved</th>
                        <th style={{ textAlign: 'center', padding: '10px', fontSize: '12px', color: '#666' }}>Resolution %</th>
                        <th style={{ textAlign: 'center', padding: '10px', fontSize: '12px', color: '#666' }}>Satisfaction</th>
                      </tr></thead>
                      <tbody>
                        {reportData.topCompanies.map((company) => (
                          <tr key={company.name} style={{ borderBottom: '1px solid #f0f0f0' }}>
                            <td style={{ padding: '12px', fontSize: '13px' }}>{company.name}</td>
                            <td style={{ padding: '12px', fontSize: '13px', textAlign: 'center' }}>{company.tickets}</td>
                            <td style={{ padding: '12px', fontSize: '13px', textAlign: 'center' }}>{company.resolved}</td>
                            <td style={{ padding: '12px', fontSize: '13px', textAlign: 'center' }}>{Math.round((company.resolved / company.tickets) * 100)}%</td>
                            <td style={{ padding: '12px', fontSize: '13px', textAlign: 'center' }}>★ {company.satisfaction}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>SLA Performance</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '30px', flexWrap: 'wrap' }}>
                      <div style={{ textAlign: 'center' }}><div style={{ fontSize: '36px', fontWeight: 'bold', color: '#10b981' }}>{reportData.ticketSummary.slaCompliance}</div><div style={{ fontSize: '13px', color: '#666' }}>Within SLA</div></div>
                      <div style={{ textAlign: 'center' }}><div style={{ fontSize: '36px', fontWeight: 'bold', color: '#ef4444' }}>{100 - parseInt(reportData.ticketSummary.slaCompliance)}%</div><div style={{ fontSize: '13px', color: '#666' }}>Breached</div></div>
                      <div style={{ flex: 1, minWidth: '200px' }}><div style={{ width: '100%', height: '20px', background: '#f0f0f0', borderRadius: '10px' }}><div style={{ width: reportData.ticketSummary.slaCompliance, height: '20px', background: '#10b981', borderRadius: '10px' }}></div></div></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Performance Report - Desktop */}
              {reportType === 'performance' && (
                <div style={{ background: 'white', padding: '20px', borderRadius: '16px', overflowX: 'auto', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                  <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>Technician Performance</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                    <thead><tr style={{ borderBottom: '2px solid #f0f0f0' }}>
                      <th style={{ textAlign: 'left', padding: '12px', fontSize: '12px', color: '#666' }}>Technician</th>
                      <th style={{ textAlign: 'center', padding: '12px', fontSize: '12px', color: '#666' }}>Assigned</th>
                      <th style={{ textAlign: 'center', padding: '12px', fontSize: '12px', color: '#666' }}>Resolved</th>
                      <th style={{ textAlign: 'center', padding: '12px', fontSize: '12px', color: '#666' }}>Resolution %</th>
                      <th style={{ textAlign: 'center', padding: '12px', fontSize: '12px', color: '#666' }}>Avg Time</th>
                      <th style={{ textAlign: 'center', padding: '12px', fontSize: '12px', color: '#666' }}>Rating</th>
                    </tr></thead>
                    <tbody>
                      {reportData.technicianPerformance.map((tech) => (
                        <tr key={tech.name} style={{ borderBottom: '1px solid #f0f0f0' }}>
                          <td style={{ padding: '12px', fontSize: '13px', fontWeight: '500' }}>{tech.name}</td>
                          <td style={{ padding: '12px', fontSize: '13px', textAlign: 'center' }}>{tech.assigned}</td>
                          <td style={{ padding: '12px', fontSize: '13px', textAlign: 'center' }}>{tech.resolved}</td>
                          <td style={{ padding: '12px', fontSize: '13px', textAlign: 'center' }}>{Math.round((tech.resolved / tech.assigned) * 100)}%</td>
                          <td style={{ padding: '12px', fontSize: '13px', textAlign: 'center' }}>{tech.avgTime}</td>
                          <td style={{ padding: '12px', fontSize: '13px', textAlign: 'center' }}>★ {tech.satisfaction}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Financial Report - Desktop */}
              {reportType === 'financial' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '20px' }}>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                      <div style={{ fontSize: '13px', color: '#666' }}>Total Revenue (YTD)</div>
                      <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>₹12,45,000</div>
                      <div style={{ fontSize: '12px', color: '#10b981' }}>↑ 15.3%</div>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                      <div style={{ fontSize: '13px', color: '#666' }}>AMC Revenue</div>
                      <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#3b82f6' }}>₹7,85,000</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>63% of total</div>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                      <div style={{ fontSize: '13px', color: '#666' }}>Service Revenue</div>
                      <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f59e0b' }}>₹4,60,000</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>37% of total</div>
                    </div>
                  </div>
                  <div style={{ background: 'white', padding: '20px', borderRadius: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '16px' }}>Monthly Revenue (AMC vs Service)</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '200px', gap: '5px' }}>
                      {reportData.revenueData.map((data) => (
                        <div key={data.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '2px', height: '150px', alignItems: 'flex-end' }}>
                            <div style={{ width: '40%', background: '#3b82f6', height: `${(data.amc / 60000) * 150}px`, borderRadius: '4px 4px 0 0' }}></div>
                            <div style={{ width: '40%', background: '#f59e0b', height: `${(data.service / 60000) * 150}px`, borderRadius: '4px 4px 0 0' }}></div>
                          </div>
                          <span style={{ fontSize: '11px', marginTop: '5px' }}>{data.month}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '15px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', background: '#3b82f6', borderRadius: '3px' }}></div><span style={{ fontSize: '12px' }}>AMC Revenue</span></div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', background: '#f59e0b', borderRadius: '3px' }}></div><span style={{ fontSize: '12px' }}>Service Revenue</span></div>
                    </div>
                  </div>
                </div>
              )}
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