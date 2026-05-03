import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";

const companies = [
  { id: 1, name: 'Tech Solutions Inc.', location: 'Mumbai', contact: 'Rahul Mehta' },
  { id: 2, name: 'Global Enterprises', location: 'Delhi', contact: 'Priya Sharma' },
  { id: 3, name: 'Digital Systems', location: 'Bangalore', contact: 'Amit Kumar' },
  { id: 4, name: 'Innovation Labs', location: 'Pune', contact: 'Neha Gupta' },
  { id: 5, name: 'Creative Studios', location: 'Hyderabad', contact: 'Vikram Singh' },
  { id: 6, name: 'Alpha Technologies', location: 'Chennai', contact: 'Sneha Reddy' },
];

const devices = [
  { 
    id: 1, 
    name: 'Dell Latitude 5420', 
    type: 'Laptop',
    brand: 'Dell',
    model: 'Latitude 5420',
    serialNumber: 'DL5420-2024-001',
    assetTag: 'AST-LT-001',
    company: 'Tech Solutions Inc.',
    companyId: 1,
    location: 'Mumbai Office',
    status: 'Active',
    warranty: '2025-12-31',
    warrantyStatus: 'Active',
    amc: 'Yes',
    amcExpiry: '2024-12-31',
    lastMaintenance: '2024-01-15',
    nextMaintenance: '2024-04-15',
    processor: 'Intel Core i7-1165G7',
    ram: '16GB DDR4',
    storage: '512GB NVMe SSD',
    os: 'Windows 11 Pro',
    ipAddress: '192.168.1.101',
    assignedTo: 'Rahul Mehta',
    purchaseDate: '2023-06-15',
    purchasePrice: '₹85,000',
    vendor: 'Dell India',
    notes: 'Primary device for CEO'
  },
  { 
    id: 2, 
    name: 'HP LaserJet Pro M15w', 
    type: 'Printer',
    brand: 'HP',
    model: 'LaserJet Pro M15w',
    serialNumber: 'HP-M15W-2024-002',
    assetTag: 'AST-PR-001',
    company: 'Global Enterprises',
    companyId: 2,
    location: 'Delhi Office',
    status: 'Active',
    warranty: '2025-06-30',
    warrantyStatus: 'Active',
    amc: 'Yes',
    amcExpiry: '2024-06-30',
    lastMaintenance: '2024-01-10',
    nextMaintenance: '2024-04-10',
    connectivity: 'USB, Wireless',
    ipAddress: '192.168.1.105',
    assignedTo: 'IT Dept',
    purchaseDate: '2023-08-20',
    purchasePrice: '₹15,000',
    vendor: 'HP India',
    notes: 'Color printer'
  },
  // ... (Abbreviated for migration, can add more if needed)
];

const tickets = [
  { 
    id: 1,
    ticketId: 'TKT-2024-001',
    company: 'Tech Solutions Inc.',
    companyId: 1,
    contact: 'Rahul Mehta',
    contactPhone: '+919876543210',
    contactEmail: 'rahul@techsolutions.com',
    device: 'Dell Latitude 5420',
    deviceId: 1,
    problem: 'Printer not working - Paper jam error',
    description: 'Printer showing paper jam error even after clearing all paper. Tried restarting multiple times.',
    category: 'Hardware',
    priority: 'High',
    status: 'Open',
    createdDate: '2024-02-23 09:30 AM',
    createdBy: 'Rahul Mehta',
    assignedTo: 'Raj Patel',
    assignedToId: 101,
    dueDate: '2024-02-24',
    attachments: 2,
    comments: 3,
    whatsappEnabled: true
  },
  // ... (Abbreviated for migration)
];

export const migrateData = async () => {
  try {
    console.log("Starting migration...");
    
    // Migrate Companies
    for (const company of companies) {
      await addDoc(collection(db, "companies"), company);
    }
    console.log("Companies migrated.");

    // Migrate Devices
    for (const device of devices) {
      await addDoc(collection(db, "devices"), device);
    }
    console.log("Devices migrated.");

    // Migrate Tickets
    for (const ticket of tickets) {
      await addDoc(collection(db, "tickets"), ticket);
    }
    console.log("Tickets migrated.");

    console.log("Migration finished successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  }
};
