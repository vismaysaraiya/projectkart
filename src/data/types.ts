export type Role = "guest" | "customer" | "creator" | "admin";
export type ProjectType = "Ready-made" | "Customizable";
export type Difficulty = "Easy" | "Medium" | "Advanced";
export type DeliveryMethod = "Courier" | "Pickup" | "Courier & Pickup";
export type StockStatus = "In Stock" | "Low Stock" | "Made to Order" | "Out of Stock";
export type ApprovalStatus = "Approved" | "Pending" | "Rejected";
export type City = "Ahmedabad" | "Gandhinagar" | "Surat" | "Vadodara" | "Mumbai" | "Pune" | "Bengaluru";

export interface Category {
  id: string;
  name: string;
  icon: string; // lucide icon name
  color: string; // pastel key, see lib/palette
  active: boolean;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  subject: string;
  schoolClass: string; // e.g. "Class 5" or "Class 6–8"
  classMin: number;
  classMax: number;
  price: number;
  mrp?: number;
  creatorId: string;
  rating: number;
  reviewCount: number;
  projectType: ProjectType;
  difficulty: Difficulty;
  prepTimeDays: number;
  deliveryMethod: DeliveryMethod;
  image: string; // "icon:<LucideName>" or a data: URL
  stockStatus: StockStatus;
  approvalStatus: ApprovalStatus;
  highlights: string[];
  createdAt: string;
  sold: number;
}

export interface Creator {
  id: string;
  name: string;
  studio: string;
  city: City;
  area: string;
  bio: string;
  rating: number;
  reviews: number;
  joined: string;
  verified: boolean;
  status: "Active" | "Suspended";
  specialties: string[];
  phone: string;
  pickupInstructions: string;
  upi: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: City;
  address: string;
  pincode: string;
  children: { name: string; schoolClass: string; school: string }[];
  joined: string;
  status: "Active" | "Blocked";
}

export type OrderStatus =
  | "Placed"
  | "Confirmed"
  | "In Progress"
  | "Shipped"
  | "Ready for Pickup"
  | "Delivered"
  | "Picked Up"
  | "Cancelled";

export type PaymentMethod = "UPI" | "Card" | "COD";

export interface OrderItem {
  projectId?: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  custom?: { requestId: string; quotationId: string };
}

export interface Order {
  id: string;
  customerId: string;
  creatorId: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  commissionRate: number;
  commission: number;
  creatorEarning: number;
  deliveryMethod: "Courier" | "Pickup";
  address?: string;
  trackingNumber?: string;
  courierPartner?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: "Paid" | "Pending (COD)" | "Refunded";
  transactionId: string;
  status: OrderStatus;
  history: { status: OrderStatus; at: string; note?: string }[];
  createdAt: string;
  expectedBy: string;
  type: "Ready-made" | "Custom";
}

export interface Quotation {
  id: string;
  requestId: string;
  creatorId: string;
  price: number;
  days: number;
  message: string;
  includes: string[];
  createdAt: string;
  status: "Submitted" | "Accepted" | "Declined";
}

export interface CustomRequest {
  id: string;
  customerId: string;
  title: string;
  categoryId: string;
  schoolClass: string;
  description: string;
  budgetMin: number;
  budgetMax: number;
  neededBy: string;
  deliveryPreference: "Courier" | "Pickup";
  city: City;
  status: "Open" | "Accepted" | "Ordered" | "Closed";
  createdAt: string;
  acceptedQuotationId?: string;
  orderId?: string;
}

export interface Payout {
  id: string;
  creatorId: string;
  amount: number;
  status: "Paid" | "Processing" | "Requested";
  requestedAt: string;
  paidAt?: string;
  reference?: string;
}

export interface CartItem {
  projectId: string;
  qty: number;
}

export interface Settings {
  commissionRate: number; // percent
  codEnabled: boolean;
  courierFee: number;
  freeCourierAbove: number;
}
