/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'DONOR' | 'RECEIVER' | 'VOLUNTEER' | 'ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar: string;
  verified: boolean;
  rating: number;
  completedTasks: number;
  organizationName?: string; // For NGOs/Receivers
  businessType?: string; // For Donors: Restaurant, Bakery, Caterer, etc.
}

export type FoodType = 'Veg' | 'Non-Veg' | 'Vegan';
export type FoodCategory = 'Cooked Food' | 'Bakery & Sweets' | 'Groceries' | 'Fresh Produce' | 'Canned & Packaged';

export interface FoodDonation {
  id: string;
  name: string;
  category: FoodCategory;
  quantity: string; // e.g. "5 kg", "12 packets"
  servings: number;
  type: FoodType;
  cookedTime: string;
  expiryTime: string;
  pickupAddress: string;
  lat: number;
  lng: number;
  image: string;
  specialInstructions?: string;
  status: 'Available' | 'Requested' | 'Approved' | 'PickedUp' | 'OnTheWay' | 'Delivered' | 'Cancelled';
  donorId: string;
  donorName: string;
  donorBusiness?: string;
  receiverId?: string;
  receiverName?: string;
  volunteerId?: string;
  volunteerName?: string;
}

export interface FoodRequest {
  id: string;
  donationId: string;
  donationName: string;
  donorId: string;
  donorName: string;
  receiverId: string;
  receiverName: string;
  receiverPhone: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  message: string;
  createdAt: string;
}

export interface DeliveryTask {
  id: string;
  donationId: string;
  donationName: string;
  pickupAddress: string;
  deliveryAddress: string;
  donorId: string;
  donorName: string;
  donorPhone: string;
  receiverId: string;
  receiverName: string;
  receiverPhone: string;
  volunteerId: string;
  volunteerName: string;
  status: 'Assigned' | 'PickedUp' | 'OnTheWay' | 'Delivered';
  lat: number; // Current simulated lat of volunteer
  lng: number; // Current simulated lng of volunteer
  pickupLat: number;
  pickupLng: number;
  deliveryLat: number;
  deliveryLng: number;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  donationId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  titleTa: string;
  body: string;
  bodyTa: string;
  type: 'donation' | 'request' | 'delivery' | 'chat' | 'system';
  timestamp: string;
  read: boolean;
  actionId?: string; // ID of donation, request, or delivery
}

export interface AnalyticsSummary {
  totalDonations: number;
  mealsSaved: number;
  foodWasteReducedKg: number;
  co2PreventedKg: number;
  activeDonors: number;
  activeVolunteers: number;
  activeNgos: number;
}

// Language translations
export const translations = {
  en: {
    appName: "Unavu Paalam",
    tagline: "Bridging excess food with those in need",
    splashDesc: "Unavu Paalam connects surplus food from hotels, weddings, and homes with local shelters and NGOs, reducing waste and feeding people.",
    getStarted: "Get Started",
    login: "Log In",
    register: "Register",
    logout: "Log Out",
    email: "Email Address",
    password: "Password",
    phone: "Phone Number",
    fullName: "Full Name",
    roleSelection: "Choose Your Role",
    forgotPassword: "Forgot Password?",
    enterEmailReset: "Enter your email to receive a password reset OTP simulation.",
    verifyOtp: "Verify OTP",
    enterOtp: "Enter the 6-digit OTP sent to your device",
    otpSimulated: "[Simulated] Your OTP is:",
    roleDonor: "Food Donor",
    roleDonorDesc: "Restaurants, caterers, bakeries, supermarkets, or households.",
    roleReceiver: "Receiver (NGO/Shelter)",
    roleReceiverDesc: "Orphanages, food banks, shelters, or social kitchens.",
    roleVolunteer: "Volunteer",
    roleVolunteerDesc: "Collect and deliver food safely to receivers.",
    roleAdmin: "Administrator",
    roleAdminDesc: "Moderate listings, verify NGOs, and review reports.",
    donorDashboard: "Donor Dashboard",
    receiverDashboard: "Receiver Dashboard",
    volunteerDashboard: "Volunteer Dashboard",
    adminDashboard: "Admin Panel",
    activeDonations: "My Active Listings",
    donationHistory: "Donation History",
    addDonation: "Donate Food",
    foodName: "Food Name",
    category: "Category",
    quantity: "Quantity (e.g. 10 kg)",
    servings: "Estimated Servings",
    foodType: "Food Type",
    cookedDate: "Cooked Date & Time",
    expiryDate: "Expiry Date & Time",
    pickupAddress: "Pickup Address",
    gpsLocation: "GPS Location (Map)",
    specialInstructions: "Special Instructions",
    uploadImage: "Upload Food Image",
    veg: "Veg",
    nonVeg: "Non-Veg",
    vegan: "Vegan",
    submitDonation: "Submit Donation",
    browseDonations: "Browse Food",
    searchFilter: "Search & Filter",
    nearbyDonations: "Nearby Listings Map",
    requestFood: "Request Food",
    requestSuccess: "Request Sent Successfully!",
    myRequests: "My Food Requests",
    deliveryTasks: "Active Delivery Tasks",
    trackDelivery: "Track Delivery",
    markPickedUp: "Mark as Picked Up",
    markOnTheWay: "Mark as On the Way",
    markDelivered: "Mark as Delivered",
    completeDelivery: "Confirm Safe Delivery",
    verificationCode: "QR / PIN Verification",
    enterPin: "Enter 4-Digit Collection PIN",
    messages: "Messages / Chat",
    notifications: "Notifications",
    profile: "My Profile",
    settings: "Settings",
    language: "Language / மொழி",
    theme: "Visual Theme",
    light: "Light",
    dark: "Dark",
    english: "English",
    tamil: "தமிழ் (Tamil)",
    mealsSavedVal: "Meals Saved",
    wasteReducedVal: "Food Saved (kg)",
    co2PreventedVal: "CO₂ Saved (kg)",
    verifiedNgo: "Verified NGO",
    unverifiedNgo: "Verification Pending",
    verifyAction: "Verify NGO",
    moderateDonation: "Moderate Listing",
    reports: "System Statistics",
    aboutUs: "About Unavu Paalam",
    successMsg: "Action completed successfully!",
    statusPending: "Pending",
    statusApproved: "Approved",
    statusRejected: "Rejected",
    statusAvailable: "Available",
    statusPickedUp: "Picked Up",
    statusOnTheWay: "On the Way",
    statusDelivered: "Delivered",
    send: "Send",
    placeholderTypeMsg: "Type a message...",
    emptyDonations: "No active donations available.",
    emptyRequests: "No active requests found.",
    emptyTasks: "No active delivery tasks assigned.",
    emptyNotifications: "You're all caught up!",
  },
  ta: {
    appName: "உணவு பாலம்",
    tagline: "அதிகப்படியான உணவை தேவையுள்ளவர்களுடன் இணைக்கிறது",
    splashDesc: "உணவு பாலம் ஹோட்டல்கள், திருமணங்கள் மற்றும் வீடுகளில் இருந்து மீதமாகும் உணவை உள்ளூர் காப்பகங்கள் மற்றும் தொண்டு நிறுவனங்களுடன் இணைத்து, உணவு வீணாவதைத் தடுக்கிறது.",
    getStarted: "தொடங்கவும்",
    login: "உள்நுழைக",
    register: "பதிவு செய்க",
    logout: "வெளியேறுக",
    email: "மின்னஞ்சல் முகவரி",
    password: "கடவுச்சொல்",
    phone: "தொலைபேசி எண்",
    fullName: "முழு பெயர்",
    roleSelection: "உங்கள் பங்கைத் தேர்ந்தெடுக்கவும்",
    forgotPassword: "கடவுச்சொல் மறந்துவிட்டதா?",
    enterEmailReset: "கடவுச்சொல் மீட்டமைப்பு OTP ஐப் பெற உங்கள் மின்னஞ்சலை உள்ளிடவும்.",
    verifyOtp: "OTP ஐ சரிபார்க்கவும்",
    enterOtp: "உங்கள் சாதனத்திற்கு அனுப்பப்பட்ட 6-இலக்க OTP ஐ உள்ளிடவும்",
    otpSimulated: "[உருவகப்படுத்தப்பட்டது] உங்கள் OTP:",
    roleDonor: "உணவு வழங்குபவர்",
    roleDonorDesc: "உணவகங்கள், திருமண மண்டபங்கள், கடைகள் அல்லது வீடுகள்.",
    roleReceiver: "பெறுநர் (தொண்டு நிறுவனம்/காப்பகம்)",
    roleReceiverDesc: "அனாதை இல்லங்கள், காப்பகங்கள் அல்லது சமூக சமையலறைகள்.",
    roleVolunteer: "தன்னார்வலர் (Volunteer)",
    roleVolunteerDesc: "உணவை பாதுகாப்பாக சேகரித்து பெறுநரிடம் ஒப்படைக்கவும்.",
    roleAdmin: "நிர்வாகி (Admin)",
    roleAdminDesc: "பதிவுகளை மேற்பார்வை செய்ய மற்றும் தொண்டு நிறுவனங்களை சரிபார்க்க.",
    donorDashboard: "வழங்குபவர் முகப்பு",
    receiverDashboard: "பெறுநர் முகப்பு",
    volunteerDashboard: "தன்னார்வலர் முகப்பு",
    adminDashboard: "நிர்வாகக் குழு",
    activeDonations: "எனது செயலில் உள்ள பதிவுகள்",
    donationHistory: "வழங்கிய வரலாறு",
    addDonation: "உணவு வழங்கவும்",
    foodName: "உணவின் பெயர்",
    category: "வகை",
    quantity: "அளவு (எ.க. 10 கிலோ)",
    servings: "மதிப்பிடப்பட்ட நபர்கள்",
    foodType: "உணவு வகை",
    cookedDate: "சமைத்த தேதி & நேரம்",
    expiryDate: "காலாவதி தேதி & நேரம்",
    pickupAddress: "எடுக்கும் முகவரி",
    gpsLocation: "ஜிபிஎஸ் இடம் (வரைபடம்)",
    specialInstructions: "சிறப்பு அறிவுறுத்தல்கள்",
    uploadImage: "உணவுப் படத்தை பதிவேற்றவும்",
    veg: "சைவம்",
    nonVeg: "அசைவம்",
    vegan: "வீகன் (Vegan)",
    submitDonation: "பதிவு செய்க",
    browseDonations: "உணவு தேடுக",
    searchFilter: "தேடல் & வடிப்பான்",
    nearbyDonations: "அருகிலுள்ள வரைபடம்",
    requestFood: "உணவு தேவை எனக் கேள்",
    requestSuccess: "கோரிக்கை வெற்றிகரமாக அனுப்பப்பட்டது!",
    myRequests: "எனது உணவு கோரிக்கைகள்",
    deliveryTasks: "செயலில் உள்ள விநியோகங்கள்",
    trackDelivery: "விநியோகத்தைக் கண்காணி",
    markPickedUp: "உணவு சேகரிக்கப்பட்டது",
    markOnTheWay: "வழியில் உள்ளது",
    markDelivered: "உணவு வழங்கப்பட்டது",
    completeDelivery: "பாதுகாப்பான விநியோகத்தை உறுதிப்படுத்து",
    verificationCode: "QR / PIN குறியீடு",
    enterPin: "4-இலக்க சேகரிப்பு PIN ஐ உள்ளிடவும்",
    messages: "செய்திகள் / அரட்டை",
    notifications: "அறிவிப்புகள்",
    profile: "எனது சுயவிவரம்",
    settings: "அமைப்புகள்",
    language: "மொழி / Language",
    theme: "காட்சி தீம்",
    light: "பகல் முறை",
    dark: "இரவு முறை",
    english: "English",
    tamil: "தமிழ் (Tamil)",
    mealsSavedVal: "காப்பாற்றப்பட்ட உணவுகள்",
    wasteReducedVal: "சேமிக்கப்பட்ட உணவு (கிலோ)",
    co2PreventedVal: "தவிர்க்கப்பட்ட CO₂ (கிலோ)",
    verifiedNgo: "சரிபார்க்கப்பட்ட NGO",
    unverifiedNgo: "சரிபார்ப்பு நிலுவையில் உள்ளது",
    verifyAction: "NGO ஐ சரிபார்",
    moderateDonation: "பதிவை நிர்வகி",
    reports: "கணினி புள்ளிவிவரங்கள்",
    aboutUs: "உணவு பாலம் பற்றி",
    successMsg: "செயல் வெற்றிகரமாக முடிந்தது!",
    statusPending: "நிலுவையில் உள்ளது",
    statusApproved: "அங்கீகரிக்கப்பட்டது",
    statusRejected: "நிராகரிக்கப்பட்டது",
    statusAvailable: "கிடைக்கக்கூடியது",
    statusPickedUp: "எடுக்கப்பட்டது",
    statusOnTheWay: "வழியில் உள்ளது",
    statusDelivered: "வழங்கப்பட்டது",
    send: "அனுப்பு",
    placeholderTypeMsg: "செய்தியை உள்ளிடவும்...",
    emptyDonations: "செயலில் உள்ள பதிவுகள் எதுவும் இல்லை.",
    emptyRequests: "கோரிக்கைகள் எதுவும் இல்லை.",
    emptyTasks: "விநியோக பணிகள் எதுவும் இல்லை.",
    emptyNotifications: "எல்லா அறிவிப்புகளும் படிக்கப்பட்டன!",
  }
};

// Initial profiles
export const mockProfiles: UserProfile[] = [
  {
    id: 'donor-1',
    name: 'Annam Heritage Hotel',
    email: 'hotel@unavupaalam.org',
    phone: '9876543210',
    role: 'DONOR',
    avatar: '🏢',
    verified: true,
    rating: 4.8,
    completedTasks: 32,
    businessType: 'Restaurant'
  },
  {
    id: 'receiver-1',
    name: 'Anbu Illam Orphanage',
    email: 'ngo@unavupaalam.org',
    phone: '8765432109',
    role: 'RECEIVER',
    avatar: '🏡',
    verified: true,
    rating: 4.9,
    completedTasks: 19,
    organizationName: 'Anbu Charity Trust'
  },
  {
    id: 'volunteer-1',
    name: 'Karthik Kumar',
    email: 'volunteer@unavupaalam.org',
    phone: '7654321098',
    role: 'VOLUNTEER',
    avatar: '🚴',
    verified: true,
    rating: 4.7,
    completedTasks: 45
  },
  {
    id: 'admin-1',
    name: 'Sundar Rajan',
    email: 'admin@unavupaalam.org',
    phone: '6543210987',
    role: 'ADMIN',
    avatar: '🛡️',
    verified: true,
    rating: 5.0,
    completedTasks: 0
  }
];

// Seed listings
export const initialDonations: FoodDonation[] = [
  {
    id: 'don-1',
    name: 'Veg Biryani & Gravy',
    category: 'Cooked Food',
    quantity: '15 kg',
    servings: 45,
    type: 'Veg',
    cookedTime: '2026-07-13T18:00',
    expiryTime: '2026-07-14T02:00',
    pickupAddress: 'Annam Heritage, 42 T-Nagar, Chennai',
    lat: 13.0418,
    lng: 80.2337,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
    specialInstructions: 'Please carry thermoboxes. Food is hot and packed in steel vessels.',
    status: 'Available',
    donorId: 'donor-1',
    donorName: 'Annam Heritage Hotel',
    donorBusiness: 'Restaurant'
  },
  {
    id: 'don-2',
    name: 'Assorted Bread Rolls & Buns',
    category: 'Bakery & Sweets',
    quantity: '50 Pcs',
    servings: 25,
    type: 'Vegan',
    cookedTime: '2026-07-13T16:00',
    expiryTime: '2026-07-15T16:00',
    pickupAddress: 'Sree Krishna Sweets, Adyar, Chennai',
    lat: 13.0063,
    lng: 80.2574,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    specialInstructions: 'Freshly baked, packed in paper bags. Ready for instant pickup.',
    status: 'Available',
    donorId: 'donor-2',
    donorName: 'Sree Krishna Sweets',
    donorBusiness: 'Bakery'
  },
  {
    id: 'don-3',
    name: 'Paneer Butter Masala & Roti',
    category: 'Cooked Food',
    quantity: '10 kg',
    servings: 30,
    type: 'Veg',
    cookedTime: '2026-07-13T19:30',
    expiryTime: '2026-07-14T03:30',
    pickupAddress: 'Sangeetha Veg Restaurant, Mylapore, Chennai',
    lat: 13.0330,
    lng: 80.2680,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
    status: 'Requested',
    donorId: 'donor-3',
    donorName: 'Sangeetha Restaurant',
    donorBusiness: 'Restaurant',
    receiverId: 'receiver-1',
    receiverName: 'Anbu Illam Orphanage'
  }
];

// Seed Requests
export const initialRequests: FoodRequest[] = [
  {
    id: 'req-1',
    donationId: 'don-3',
    donationName: 'Paneer Butter Masala & Roti',
    donorId: 'donor-3',
    donorName: 'Sangeetha Restaurant',
    receiverId: 'receiver-1',
    receiverName: 'Anbu Illam Orphanage',
    receiverPhone: '8765432109',
    status: 'Pending',
    message: 'We have 30 children in our home. This food would make a wonderful dinner for them. We can arrange collection.',
    createdAt: '2026-07-13T20:00:00Z'
  }
];

// Seed Deliveries
export const initialDeliveries: DeliveryTask[] = [];

// Seed Messages
export const initialMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    donationId: 'don-3',
    senderId: 'donor-3',
    senderName: 'Sangeetha Restaurant',
    senderRole: 'DONOR',
    text: 'Hello, is your volunteer arriving soon to pick up the paneer masala?',
    timestamp: '2026-07-13T20:10:00Z'
  },
  {
    id: 'msg-2',
    donationId: 'don-3',
    senderId: 'receiver-1',
    senderName: 'Anbu Illam Orphanage',
    senderRole: 'RECEIVER',
    text: 'Yes, Karthik (volunteer) is assigned and on his way to your restaurant.',
    timestamp: '2026-07-13T20:12:00Z'
  }
];

// Seed Notifications
export const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'New Donation Nearby',
    titleTa: 'அருகில் புதிய உணவு பகிர்வு',
    body: 'Annam Heritage Hotel added Veg Biryani for 45 servings.',
    bodyTa: 'அன்னம் ஹெரிடேஜ் ஹோட்டல் 45 பேருக்கு சைவ பிரியாணி வழங்குகிறது.',
    type: 'donation',
    timestamp: '2026-07-13T18:15:00Z',
    read: false,
    actionId: 'don-1'
  },
  {
    id: 'notif-2',
    title: 'New Request Received',
    titleTa: 'புதிய கோரிக்கை பெறப்பட்டது',
    body: 'Anbu Illam requested your Paneer Butter Masala.',
    bodyTa: 'அன்பு இல்லம் உங்கள் பன்னீர் பட்டர் மசாலாவை கோரியுள்ளது.',
    type: 'request',
    timestamp: '2026-07-13T20:01:00Z',
    read: false,
    actionId: 'req-1'
  }
];

// Initial Analytics
export const initialAnalytics: AnalyticsSummary = {
  totalDonations: 1240,
  mealsSaved: 38450,
  foodWasteReducedKg: 9620,
  co2PreventedKg: 24050, // Calculated roughly: 1kg food waste = 2.5kg CO2
  activeDonors: 142,
  activeVolunteers: 85,
  activeNgos: 64
};
