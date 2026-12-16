import type {
  Category, Creator, Customer, CustomRequest, Order, OrderItem, OrderStatus, Payout, PaymentMethod, Project, Quotation, Settings,
} from "./types";

/* All data below is fictional sample data for the demo. Dates are relative to "today" so the demo always looks current. */

const daysAgo = (d: number, h = 11) => {
  const t = new Date();
  t.setDate(t.getDate() - d);
  t.setHours(h, (d * 7) % 60, 0, 0);
  return t.toISOString();
};

export const SEED_SETTINGS: Settings = { commissionRate: 12, codEnabled: true, courierFee: 79, freeCourierAbove: 999 };

export const SEED_CATEGORIES: Category[] = [
  { id: "science", name: "Science", icon: "Microscope", color: "violet", active: true, description: "Working models and experiments for general science." },
  { id: "physics", name: "Physics", icon: "Magnet", color: "blue", active: true, description: "Forces, motion, electricity and machines." },
  { id: "chemistry", name: "Chemistry", icon: "FlaskConical", color: "pink", active: true, description: "Reactions, molecules and lab-safe kits." },
  { id: "biology", name: "Biology", icon: "Dna", color: "emerald", active: true, description: "Anatomy models, cells and life sciences." },
  { id: "mathematics", name: "Mathematics", icon: "Pi", color: "amber", active: true, description: "Geometry, numbers and theorem models." },
  { id: "art-craft", name: "Art & Craft", icon: "Palette", color: "rose", active: true, description: "Handmade art, folk craft and décor." },
  { id: "social-studies", name: "Social Studies", icon: "Landmark", color: "orange", active: true, description: "History, civics and geography models." },
  { id: "environmental", name: "Environmental Studies", icon: "Leaf", color: "lime", active: true, description: "Sustainability, water and energy." },
  { id: "computer-science", name: "Computer Science", icon: "Monitor", color: "cyan", active: true, description: "Coding projects and computer basics." },
  { id: "robotics", name: "Robotics", icon: "Bot", color: "indigo", active: true, description: "Sensors, Arduino and moving robots." },
];

export const SEED_CREATORS: Creator[] = [
  { id: "cr-01", name: "Priya Shah", studio: "Priya's Project Studio", city: "Ahmedabad", area: "Satellite", bio: "Former science teacher making sturdy, exam-ready working models since 2019.", rating: 4.8, reviews: 312, joined: daysAgo(720), verified: true, status: "Active", specialties: ["Science", "Physics"], phone: "+91 98250 1XXXX", pickupInstructions: "B-204, Shivalik Residency, near Star Bazaar, Satellite. Pickup 10am–7pm. Call on arrival.", upi: "priyastudio@okaxis" },
  { id: "cr-02", name: "Rohan Mehta", studio: "Little Einstein Labs", city: "Gandhinagar", area: "Sector 21", bio: "Engineer turned maker. Robotics and coding projects that actually work on demo day.", rating: 4.7, reviews: 188, joined: daysAgo(610), verified: true, status: "Active", specialties: ["Robotics", "Computer Science"], phone: "+91 97240 2XXXX", pickupInstructions: "Plot 412, Sector 21, opposite the community hall. Weekdays 4pm–8pm, weekends 10am–2pm.", upi: "einsteinlabs@okhdfc" },
  { id: "cr-03", name: "Ananya Iyer", studio: "Craft Canvas", city: "Bengaluru", area: "Indiranagar", bio: "Art & craft studio focused on Indian folk art and eco-friendly materials.", rating: 4.9, reviews: 254, joined: daysAgo(540), verified: true, status: "Active", specialties: ["Art & Craft", "Social Studies"], phone: "+91 99860 3XXXX", pickupInstructions: "12th Main, HAL 2nd Stage, Indiranagar. Ring the studio bell, 11am–6pm.", upi: "craftcanvas@okicici" },
  { id: "cr-04", name: "Kunal Desai", studio: "ModelMakers Surat", city: "Surat", area: "Adajan", bio: "Mechanical working models: hydraulics, windmills, bridges and machines.", rating: 4.6, reviews: 141, joined: daysAgo(480), verified: true, status: "Active", specialties: ["Physics", "Environmental Studies"], phone: "+91 98790 4XXXX", pickupInstructions: "Shop 7, Riverside Arcade, Adajan Patiya. Open 10am–8pm except Tuesday.", upi: "modelmakers@oksbi" },
  { id: "cr-05", name: "Sneha Patil", studio: "Green Thumb Projects", city: "Pune", area: "Kothrud", bio: "Environment and biology projects built from recycled and natural materials.", rating: 4.8, reviews: 176, joined: daysAgo(450), verified: true, status: "Active", specialties: ["Environmental Studies", "Biology"], phone: "+91 98220 5XXXX", pickupInstructions: "Flat 3, Mayur Apartments, Karve Road, Kothrud. Pickup 9am–1pm and 5pm–8pm.", upi: "greenthumb@okaxis" },
  { id: "cr-06", name: "Arjun Nair", studio: "Robo Junction", city: "Bengaluru", area: "HSR Layout", bio: "Arduino and sensor-based robots with code walkthrough for students.", rating: 4.7, reviews: 203, joined: daysAgo(400), verified: true, status: "Active", specialties: ["Robotics", "Computer Science"], phone: "+91 90080 6XXXX", pickupInstructions: "27th Main, Sector 2, HSR Layout. Pickup by appointment only.", upi: "robojunction@okhdfc" },
  { id: "cr-07", name: "Fatima Shaikh", studio: "ChemCraft Studio", city: "Mumbai", area: "Andheri West", bio: "Lab-safe chemistry kits and molecular models with clear explanation charts.", rating: 4.5, reviews: 97, joined: daysAgo(330), verified: true, status: "Active", specialties: ["Chemistry", "Science"], phone: "+91 98670 7XXXX", pickupInstructions: "Lokhandwala Complex, Building 5, Andheri West. Security desk pickup, 11am–7pm.", upi: "chemcraft@okicici" },
  { id: "cr-08", name: "Vikram Joshi", studio: "MathMagic Models", city: "Vadodara", area: "Alkapuri", bio: "Maths teacher making hands-on models that make theorems click.", rating: 4.6, reviews: 122, joined: daysAgo(300), verified: false, status: "Active", specialties: ["Mathematics"], phone: "+91 97277 8XXXX", pickupInstructions: "R.C. Dutt Road, near Alkapuri Club. Evenings 5pm–8pm.", upi: "mathmagic@oksbi" },
  { id: "cr-09", name: "Meera Kulkarni", studio: "Heritage Hands", city: "Pune", area: "Aundh", bio: "History and geography dioramas with researched details and labels.", rating: 4.7, reviews: 89, joined: daysAgo(260), verified: true, status: "Active", specialties: ["Social Studies", "Art & Craft"], phone: "+91 98500 9XXXX", pickupInstructions: "ITI Road, Aundh, next to the bakery. Pickup 10am–6pm.", upi: "heritagehands@okaxis" },
  { id: "cr-10", name: "Harsh Patel", studio: "BioModels India", city: "Ahmedabad", area: "Navrangpura", bio: "Detailed, labelled anatomy and cell models used by schools across Gujarat.", rating: 4.8, reviews: 165, joined: daysAgo(210), verified: true, status: "Active", specialties: ["Biology", "Science"], phone: "+91 99090 0XXXX", pickupInstructions: "CG Road, Navrangpura, 2nd floor above the stationery shop. 10am–7pm.", upi: "biomodels@okhdfc" },
];

type P = Omit<Project, "classMin" | "classMax" | "createdAt" | "sold" | "approvalStatus" | "rating" | "reviewCount"> & {
  r: number; rc: number; sold?: number; approval?: Project["approvalStatus"]; age?: number;
};

const raw: P[] = [
  // Science
  { id: "pk-101", name: "Volcano Eruption Working Model", description: "A clay-and-plaster volcano that erupts safely with baking soda and vinegar. Comes with a labelled cross-section of magma chamber, vent and crater.", categoryId: "science", subject: "General Science", schoolClass: "Class 4–6", price: 549, mrp: 699, creatorId: "cr-01", r: 4.7, rc: 128, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier & Pickup", image: "icon:Volcano", stockStatus: "In Stock", highlights: ["Safe eruption refill pack x3", "Labelled cross-section card", "A4 explanation sheet"], sold: 214 },
  { id: "pk-102", name: "3D Solar System Hanging Model", description: "Hand-painted planets on a rotating frame, sized in relative order with Sun at the centre. Ideal for class display and viva.", categoryId: "science", subject: "General Science", schoolClass: "Class 3–5", price: 699, mrp: 899, creatorId: "cr-01", r: 4.8, rc: 203, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier & Pickup", image: "icon:Orbit", stockStatus: "In Stock", highlights: ["Hand-painted planets", "Rotating frame", "Planet fact cards"], sold: 340 },
  { id: "pk-103", name: "Water Cycle Diorama", description: "Shows evaporation, condensation, precipitation and collection in a single shoebox diorama with arrows and labels.", categoryId: "science", subject: "General Science", schoolClass: "Class 4–6", price: 449, creatorId: "cr-04", r: 4.5, rc: 76, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier", image: "icon:CloudRain", stockStatus: "In Stock", highlights: ["Labelled stages", "Lightweight foam base", "Explanation chart"] },
  { id: "pk-104", name: "Day & Night Rotating Earth Model", description: "Hand-cranked Earth rotates in front of a lamp to show day, night and the tilt of the axis. Name and school can be added.", categoryId: "science", subject: "Geography & Science", schoolClass: "Class 5–7", price: 799, creatorId: "cr-01", r: 4.6, rc: 64, projectType: "Customizable", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Earth", stockStatus: "Made to Order", highlights: ["Battery LED sun", "23.5° tilted axis", "Personalised name plate"] },
  // Physics
  { id: "pk-111", name: "Hydraulic Arm with Syringes", description: "Four-syringe hydraulic arm that lifts and grips small objects, demonstrating Pascal's law. Wooden build, water-filled lines.", categoryId: "physics", subject: "Physics", schoolClass: "Class 7–9", price: 1199, mrp: 1499, creatorId: "cr-04", r: 4.8, rc: 156, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Wrench", stockStatus: "In Stock", highlights: ["Moves in 3 directions", "Pascal's law explanation", "Spare syringes"], sold: 188 },
  { id: "pk-112", name: "Electric Bell Working Model", description: "Rings on a push-button using an electromagnet, armature and gong. Clear acrylic base so every part is visible.", categoryId: "physics", subject: "Physics", schoolClass: "Class 7–8", price: 899, creatorId: "cr-04", r: 4.6, rc: 58, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier", image: "icon:Bell", stockStatus: "In Stock", highlights: ["Clear acrylic base", "Battery included", "Circuit diagram card"] },
  { id: "pk-113", name: "Periscope Model", description: "Two-mirror periscope in a decorated cardboard tube, demonstrating reflection of light.", categoryId: "physics", subject: "Physics", schoolClass: "Class 5–7", price: 349, creatorId: "cr-01", r: 4.4, rc: 92, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 1, deliveryMethod: "Courier & Pickup", image: "icon:Telescope", stockStatus: "In Stock", highlights: ["Real glass mirrors", "Ray diagram", "Light and durable"] },
  { id: "pk-114", name: "Electromagnet Crane", description: "Battery-powered crane picks up pins and clips with a switchable electromagnet. Winch made from recycled parts.", categoryId: "physics", subject: "Physics", schoolClass: "Class 8–10", price: 1499, creatorId: "cr-02", r: 4.7, rc: 71, projectType: "Ready-made", difficulty: "Advanced", prepTimeDays: 4, deliveryMethod: "Courier & Pickup", image: "icon:Magnet", stockStatus: "Low Stock", highlights: ["On/off switch", "Rotating boom", "Viva Q&A sheet"] },
  { id: "pk-115", name: "Simple Pendulum Lab Kit", description: "Adjustable-length pendulum on a stand with protractor scale for time-period experiments.", categoryId: "physics", subject: "Physics", schoolClass: "Class 9–10", price: 399, creatorId: "cr-04", r: 4.3, rc: 39, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 1, deliveryMethod: "Courier", image: "icon:Timer", stockStatus: "In Stock", highlights: ["3 bob sizes", "Protractor scale", "Observation table"] },
  // Chemistry
  { id: "pk-121", name: "Acid–Base Indicator Kit (Red Cabbage)", description: "Natural indicator kit with test samples showing colour change across acids and bases, plus a pH colour chart.", categoryId: "chemistry", subject: "Chemistry", schoolClass: "Class 7–9", price: 299, creatorId: "cr-07", r: 4.5, rc: 84, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 1, deliveryMethod: "Courier & Pickup", image: "icon:TestTube", stockStatus: "In Stock", highlights: ["6 test tubes", "pH chart", "Lab-safe samples"] },
  { id: "pk-122", name: "3D Periodic Table Board", description: "All 118 elements on raised colour-coded tiles grouped by family, with a legend and atomic numbers.", categoryId: "chemistry", subject: "Chemistry", schoolClass: "Class 8–10", price: 1099, creatorId: "cr-07", r: 4.7, rc: 66, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier", image: "icon:Grid3x3", stockStatus: "In Stock", highlights: ["118 raised tiles", "Family colour legend", "Wall-mountable"] },
  { id: "pk-123", name: "Molecule Models Set (Ball & Stick)", description: "Pre-built ball-and-stick models of H₂O, CO₂, CH₄, NH₃, NaCl and C₂H₅OH with name tags.", categoryId: "chemistry", subject: "Chemistry", schoolClass: "Class 9–10", price: 649, creatorId: "cr-07", r: 4.6, rc: 48, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 2, deliveryMethod: "Courier & Pickup", image: "icon:Atom", stockStatus: "In Stock", highlights: ["6 molecules", "CPK colour scheme", "Display tray"] },
  { id: "pk-124", name: "Water Purification Filter Model", description: "Layered sand, gravel and charcoal filter in a clear bottle showing how muddy water is cleaned.", categoryId: "chemistry", subject: "Chemistry & EVS", schoolClass: "Class 6–8", price: 499, creatorId: "cr-05", r: 4.5, rc: 61, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier & Pickup", image: "icon:Beaker", stockStatus: "In Stock", highlights: ["Works with real water", "Labelled layers", "Before/after jars"] },
  // Biology
  { id: "pk-131", name: "Human Heart Model (Dissectible)", description: "Life-size heart that opens into two halves to show chambers, valves and major blood vessels, colour-coded.", categoryId: "biology", subject: "Biology", schoolClass: "Class 9–10", price: 1299, mrp: 1599, creatorId: "cr-10", r: 4.9, rc: 142, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:HeartPulse", stockStatus: "In Stock", highlights: ["Opens in 2 halves", "17 numbered parts", "Blood-flow diagram"], sold: 160 },
  { id: "pk-132", name: "Human Digestive System Model", description: "Raised relief model of the alimentary canal from mouth to large intestine, with liver and pancreas.", categoryId: "biology", subject: "Biology", schoolClass: "Class 6–7", price: 899, creatorId: "cr-10", r: 4.7, rc: 87, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Utensils", stockStatus: "In Stock", highlights: ["Raised relief", "Numbered labels", "Process flow chart"] },
  { id: "pk-133", name: "Plant Cell & Animal Cell Pair", description: "Two thermocol cell models side by side with organelles in clay and a comparison chart.", categoryId: "biology", subject: "Biology", schoolClass: "Class 8", price: 749, creatorId: "cr-10", r: 4.6, rc: 110, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier & Pickup", image: "icon:Microscope", stockStatus: "In Stock", highlights: ["2 models", "Comparison chart", "12 organelles each"] },
  { id: "pk-134", name: "Human Brain Model", description: "Colour-coded brain showing cerebrum lobes, cerebellum and medulla, mounted on a stand.", categoryId: "biology", subject: "Biology", schoolClass: "Class 9–10", price: 999, creatorId: "cr-10", r: 4.6, rc: 45, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier", image: "icon:Brain", stockStatus: "Low Stock", highlights: ["Lobes colour-coded", "Stand included", "Function chart"] },
  { id: "pk-135", name: "DNA Double Helix Model", description: "Bead-and-wire double helix with colour-coded base pairs (A–T, G–C) and sugar-phosphate backbone.", categoryId: "biology", subject: "Biology", schoolClass: "Class 10–12", price: 849, creatorId: "cr-05", r: 4.7, rc: 53, projectType: "Customizable", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Dna", stockStatus: "Made to Order", highlights: ["Base-pair legend", "60 cm tall", "Choice of colours"] },
  // Mathematics
  { id: "pk-141", name: "Pythagoras Theorem Working Model", description: "Water-filled squares on a rotating board prove a² + b² = c² visually. Great for maths exhibitions.", categoryId: "mathematics", subject: "Mathematics", schoolClass: "Class 8–10", price: 449, creatorId: "cr-08", r: 4.6, rc: 74, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier & Pickup", image: "icon:Triangle", stockStatus: "In Stock", highlights: ["Rotating proof", "Formula card", "Acrylic build"] },
  { id: "pk-142", name: "3D Geometric Shapes Set", description: "Ten solids including cube, cone, cylinder, prism and pyramid with nets and formula labels.", categoryId: "mathematics", subject: "Mathematics", schoolClass: "Class 4–7", price: 299, creatorId: "cr-08", r: 4.4, rc: 96, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 1, deliveryMethod: "Courier & Pickup", image: "icon:Shapes", stockStatus: "In Stock", highlights: ["10 solids", "Printed nets", "Surface area formulas"] },
  { id: "pk-143", name: "Fraction Wall Board", description: "Colour-coded fraction strips from 1 to 1/12 on a magnetic board for comparing and adding fractions.", categoryId: "mathematics", subject: "Mathematics", schoolClass: "Class 3–5", price: 249, creatorId: "cr-08", r: 4.5, rc: 58, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 1, deliveryMethod: "Courier", image: "icon:Layers", stockStatus: "In Stock", highlights: ["Magnetic strips", "12 rows", "Activity sheet"] },
  { id: "pk-144", name: "Abacus & Place Value Board", description: "Wooden abacus with place value chart for ones, tens, hundreds and thousands.", categoryId: "mathematics", subject: "Mathematics", schoolClass: "Class 1–3", price: 199, creatorId: "cr-08", r: 4.3, rc: 41, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 1, deliveryMethod: "Courier & Pickup", image: "icon:Calculator", stockStatus: "In Stock", highlights: ["Wooden frame", "Place value chart", "Practice card"] },
  { id: "pk-145", name: "Pi (π) Discovery Wheel", description: "Rolling wheel with string and scale to discover π by measuring circumference against diameter.", categoryId: "mathematics", subject: "Mathematics", schoolClass: "Class 6–8", price: 349, creatorId: "cr-08", r: 4.4, rc: 27, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier", image: "icon:Pi", stockStatus: "In Stock", highlights: ["3 wheel sizes", "Measuring tape", "Worksheet"] },
  // Art & Craft
  { id: "pk-151", name: "Warli Art Wall Panel", description: "Hand-painted Warli folk art on a mud-finish board depicting a harvest dance. Name of student can be added.", categoryId: "art-craft", subject: "Art & Craft", schoolClass: "Class 4–8", price: 599, creatorId: "cr-03", r: 4.9, rc: 118, projectType: "Customizable", difficulty: "Easy", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Palette", stockStatus: "Made to Order", highlights: ["Hand-painted", "Mud-finish board", "History note on Warli"] },
  { id: "pk-152", name: "Clay Model Village Scene", description: "A miniature Indian village with huts, well, trees and farm animals in air-dry clay.", categoryId: "art-craft", subject: "Art & Craft", schoolClass: "Class 2–5", price: 699, creatorId: "cr-03", r: 4.8, rc: 70, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Home", stockStatus: "In Stock", highlights: ["Air-dry clay", "20+ pieces", "Sturdy base"] },
  { id: "pk-153", name: "Recycled Bottle Planter Set", description: "Three painted planters made from plastic bottles with soil and saplings — art meets sustainability.", categoryId: "art-craft", subject: "Art & Craft", schoolClass: "Class 3–6", price: 349, creatorId: "cr-03", r: 4.6, rc: 52, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Pickup", image: "icon:Flower2", stockStatus: "In Stock", highlights: ["3 planters", "Live saplings", "Pickup only (plants)"] },
  // Social Studies
  { id: "pk-161", name: "Indian Parliament 3D Model", description: "Circular Sansad Bhavan model in MDF with Lok Sabha and Rajya Sabha labels and an info card on how laws are made.", categoryId: "social-studies", subject: "Civics", schoolClass: "Class 7–9", price: 1399, creatorId: "cr-09", r: 4.7, rc: 44, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 4, deliveryMethod: "Courier & Pickup", image: "icon:Landmark", stockStatus: "In Stock", highlights: ["MDF build", "Law-making flowchart", "Labelled chambers"] },
  { id: "pk-162", name: "Indus Valley Civilization Diorama", description: "Recreates Mohenjo-daro's Great Bath, granary and grid streets with researched captions.", categoryId: "social-studies", subject: "History", schoolClass: "Class 6", price: 1099, creatorId: "cr-09", r: 4.8, rc: 38, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 4, deliveryMethod: "Courier & Pickup", image: "icon:Castle", stockStatus: "In Stock", highlights: ["Great Bath & granary", "Captions", "Timeline card"] },
  { id: "pk-163", name: "India Relief Map (States & Rivers)", description: "Raised relief map of India showing mountains, plateaus, major rivers and state boundaries.", categoryId: "social-studies", subject: "Geography", schoolClass: "Class 5–8", price: 799, creatorId: "cr-09", r: 4.6, rc: 63, projectType: "Customizable", difficulty: "Easy", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Map", stockStatus: "Made to Order", highlights: ["Raised relief", "Rivers in blue", "Optional state labels"] },
  // Environmental
  { id: "pk-171", name: "Rainwater Harvesting Model", description: "Rooftop collection, filter pit and storage tank with working water flow. A favourite for EVS exhibitions.", categoryId: "environmental", subject: "Environmental Studies", schoolClass: "Class 6–8", price: 899, mrp: 1099, creatorId: "cr-05", r: 4.8, rc: 131, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Droplets", stockStatus: "In Stock", highlights: ["Working water flow", "Filter pit layers", "Explanation chart"], sold: 175 },
  { id: "pk-172", name: "Windmill Working Model", description: "Fan-driven windmill lights an LED through a small DC generator, demonstrating wind energy conversion.", categoryId: "environmental", subject: "Environmental Studies", schoolClass: "Class 6–9", price: 999, creatorId: "cr-04", r: 4.6, rc: 82, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Wind", stockStatus: "In Stock", highlights: ["Lights an LED", "DC generator", "Energy flow card"] },
  { id: "pk-173", name: "Smart City Eco Model", description: "Large board with solar street lights, waste segregation, green belt and metro line — LEDs and motors included.", categoryId: "environmental", subject: "Environmental Studies", schoolClass: "Class 7–10", price: 2299, creatorId: "cr-05", r: 4.9, rc: 36, projectType: "Customizable", difficulty: "Advanced", prepTimeDays: 6, deliveryMethod: "Pickup", image: "icon:Building2", stockStatus: "Made to Order", highlights: ["2 x 2 ft board", "LED lights + motor", "Pickup recommended (large)"] },
  { id: "pk-174", name: "Waste Segregation Model", description: "Wet, dry and hazardous waste bins with sorted miniatures and a composting cross-section.", categoryId: "environmental", subject: "Environmental Studies", schoolClass: "Class 3–6", price: 399, creatorId: "cr-05", r: 4.5, rc: 67, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier & Pickup", image: "icon:Recycle", stockStatus: "In Stock", highlights: ["3 colour bins", "Compost section", "Do & don't chart"] },
  // Computer Science
  { id: "pk-181", name: "Computer Parts Labelled Model", description: "Mini CPU, monitor, keyboard and mouse with a cut-open cabinet showing motherboard, RAM and storage.", categoryId: "computer-science", subject: "Computer Science", schoolClass: "Class 4–7", price: 599, creatorId: "cr-02", r: 4.5, rc: 49, projectType: "Ready-made", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier & Pickup", image: "icon:Cpu", stockStatus: "In Stock", highlights: ["Cut-open cabinet", "Input/output labels", "Fact card"] },
  { id: "pk-182", name: "Binary Number LED Light Board", description: "Eight switches light LEDs to show binary values 0–255 with a decimal conversion chart.", categoryId: "computer-science", subject: "Computer Science", schoolClass: "Class 7–10", price: 1199, creatorId: "cr-06", r: 4.7, rc: 33, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:CircuitBoard", stockStatus: "In Stock", highlights: ["8-bit switches", "USB powered", "Conversion chart"] },
  { id: "pk-183", name: "Scratch Game Project + Report", description: "Custom Scratch quiz game on your chosen topic, delivered with a printed and spiral-bound project report.", categoryId: "computer-science", subject: "Computer Science", schoolClass: "Class 5–8", price: 499, creatorId: "cr-02", r: 4.6, rc: 57, projectType: "Customizable", difficulty: "Easy", prepTimeDays: 2, deliveryMethod: "Courier", image: "icon:Code", stockStatus: "Made to Order", highlights: ["Topic of your choice", "Printed report", "Pen drive with game"] },
  // Robotics
  { id: "pk-191", name: "Line Follower Robot", description: "IR-sensor robot that follows a black track. Arduino-based with commented code and a printed track sheet.", categoryId: "robotics", subject: "Robotics", schoolClass: "Class 8–12", price: 2499, creatorId: "cr-06", r: 4.8, rc: 72, projectType: "Ready-made", difficulty: "Advanced", prepTimeDays: 5, deliveryMethod: "Courier & Pickup", image: "icon:Bot", stockStatus: "Low Stock", highlights: ["Arduino Uno", "Track sheet included", "Code walkthrough video"], sold: 96 },
  { id: "pk-192", name: "Obstacle-Avoiding Robot Car", description: "Ultrasonic-sensor car that detects and turns away from obstacles. Rechargeable battery pack included.", categoryId: "robotics", subject: "Robotics", schoolClass: "Class 9–12", price: 2450, creatorId: "cr-06", r: 4.7, rc: 58, projectType: "Ready-made", difficulty: "Advanced", prepTimeDays: 5, deliveryMethod: "Courier & Pickup", image: "icon:Car", stockStatus: "In Stock", highlights: ["Ultrasonic sensor", "Rechargeable", "Circuit diagram"] },
  { id: "pk-193", name: "Smart Dustbin with Sensor", description: "Lid opens automatically when a hand comes near, using an ultrasonic sensor and servo motor.", categoryId: "robotics", subject: "Robotics", schoolClass: "Class 7–10", price: 1799, creatorId: "cr-02", r: 4.6, rc: 64, projectType: "Ready-made", difficulty: "Advanced", prepTimeDays: 4, deliveryMethod: "Courier & Pickup", image: "icon:Trash2", stockStatus: "In Stock", highlights: ["Touch-free lid", "Servo motor", "Project report"] },
  { id: "pk-194", name: "Solar-Powered Car", description: "Lightweight car driven by a small solar panel and DC motor — runs in direct sunlight.", categoryId: "robotics", subject: "Robotics & Energy", schoolClass: "Class 6–9", price: 1299, creatorId: "cr-06", r: 4.5, rc: 41, projectType: "Ready-made", difficulty: "Medium", prepTimeDays: 3, deliveryMethod: "Courier & Pickup", image: "icon:Sun", stockStatus: "In Stock", highlights: ["Solar panel", "DC motor", "Energy explanation"] },
  // Pending approval (shows in admin queue)
  { id: "pk-195", name: "Magnetic Levitation Train Model", description: "A small train floats over a magnetic track to explain maglev transport.", categoryId: "physics", subject: "Physics", schoolClass: "Class 8–10", price: 1899, creatorId: "cr-04", r: 0, rc: 0, projectType: "Ready-made", difficulty: "Advanced", prepTimeDays: 5, deliveryMethod: "Courier & Pickup", image: "icon:TrainFront", stockStatus: "Made to Order", highlights: ["Floating train", "Neodymium track", "Explanation chart"], approval: "Pending", age: 2 },
  { id: "pk-196", name: "Kathakali Mask Craft", description: "Papier-mâché Kathakali mask painted in traditional colours, with a note on Kerala's dance heritage.", categoryId: "art-craft", subject: "Art & Craft", schoolClass: "Class 5–8", price: 649, creatorId: "cr-03", r: 0, rc: 0, projectType: "Customizable", difficulty: "Medium", prepTimeDays: 4, deliveryMethod: "Courier & Pickup", image: "icon:Drama", stockStatus: "Made to Order", highlights: ["Papier-mâché", "Hand-painted", "Heritage note"], approval: "Pending", age: 1 },
];

const classRange = (s: string): [number, number] => {
  const nums = s.match(/\d+/g)?.map(Number) ?? [1, 12];
  return [nums[0]!, nums[nums.length - 1]!];
};

export const SEED_PROJECTS: Project[] = raw.map((p, i) => {
  const { r, rc, sold, approval, age, ...rest } = p;
  const [classMin, classMax] = classRange(p.schoolClass);
  return {
    ...rest,
    classMin,
    classMax,
    rating: r,
    reviewCount: rc,
    approvalStatus: approval ?? "Approved",
    createdAt: daysAgo(age ?? 200 - i * 4),
    sold: sold ?? Math.round(rc * 1.4),
  };
});

export const SEED_CUSTOMERS: Customer[] = [
  { id: "cu-01", name: "Neha Sharma", email: "neha.sharma@example.com", phone: "+91 98XXX 10001", city: "Ahmedabad", address: "A-12, Sunrise Park, Bodakdev", pincode: "380054", children: [{ name: "Aarav", schoolClass: "Class 5", school: "Delhi Public School, Bopal" }, { name: "Myra", schoolClass: "Class 8", school: "Delhi Public School, Bopal" }], joined: daysAgo(300), status: "Active" },
  { id: "cu-02", name: "Rajesh Kumar", email: "rajesh.k@example.com", phone: "+91 98XXX 10002", city: "Gandhinagar", address: "Plot 88, Sector 7", pincode: "382007", children: [{ name: "Ishaan", schoolClass: "Class 7", school: "Kendriya Vidyalaya" }], joined: daysAgo(280), status: "Active" },
  { id: "cu-03", name: "Pooja Mehta", email: "pooja.mehta@example.com", phone: "+91 98XXX 10003", city: "Surat", address: "702, Green Avenue, Vesu", pincode: "395007", children: [{ name: "Kiara", schoolClass: "Class 6", school: "Ryan International" }], joined: daysAgo(260), status: "Active" },
  { id: "cu-04", name: "Amit Trivedi", email: "amit.t@example.com", phone: "+91 98XXX 10004", city: "Vadodara", address: "14, Sampatrao Colony, Alkapuri", pincode: "390007", children: [{ name: "Vihaan", schoolClass: "Class 9", school: "Navrachana School" }], joined: daysAgo(250), status: "Active" },
  { id: "cu-05", name: "Sunita Rao", email: "sunita.rao@example.com", phone: "+91 98XXX 10005", city: "Mumbai", address: "B-1104, Lake Homes, Powai", pincode: "400076", children: [{ name: "Anaya", schoolClass: "Class 4", school: "Hiranandani Foundation School" }], joined: daysAgo(240), status: "Active" },
  { id: "cu-06", name: "Deepak Joshi", email: "deepak.j@example.com", phone: "+91 98XXX 10006", city: "Pune", address: "5, Prabhat Road, Erandwane", pincode: "411004", children: [{ name: "Reyansh", schoolClass: "Class 10", school: "The Bishop's School" }], joined: daysAgo(230), status: "Active" },
  { id: "cu-07", name: "Kavya Reddy", email: "kavya.r@example.com", phone: "+91 98XXX 10007", city: "Bengaluru", address: "221, 5th Cross, Koramangala", pincode: "560034", children: [{ name: "Advik", schoolClass: "Class 8", school: "National Public School" }], joined: daysAgo(210), status: "Active" },
  { id: "cu-08", name: "Manish Patel", email: "manish.p@example.com", phone: "+91 98XXX 10008", city: "Ahmedabad", address: "C-3, Shanti Nagar, Maninagar", pincode: "380008", children: [{ name: "Diya", schoolClass: "Class 3", school: "Udgam School" }], joined: daysAgo(190), status: "Active" },
  { id: "cu-09", name: "Ritu Agarwal", email: "ritu.a@example.com", phone: "+91 98XXX 10009", city: "Surat", address: "45, Ghod Dod Road", pincode: "395001", children: [{ name: "Arjun", schoolClass: "Class 7", school: "Podar International" }], joined: daysAgo(170), status: "Active" },
  { id: "cu-10", name: "Sanjay Kulkarni", email: "sanjay.k@example.com", phone: "+91 98XXX 10010", city: "Pune", address: "18, Baner Road, Baner", pincode: "411045", children: [{ name: "Sara", schoolClass: "Class 6", school: "Vibgyor High" }], joined: daysAgo(150), status: "Active" },
  { id: "cu-11", name: "Anjali Desai", email: "anjali.d@example.com", phone: "+91 98XXX 10011", city: "Vadodara", address: "9, Old Padra Road", pincode: "390015", children: [{ name: "Krish", schoolClass: "Class 5", school: "Bright Day School" }], joined: daysAgo(130), status: "Active" },
  { id: "cu-12", name: "Farhan Qureshi", email: "farhan.q@example.com", phone: "+91 98XXX 10012", city: "Mumbai", address: "301, Sea Breeze, Bandra West", pincode: "400050", children: [{ name: "Zara", schoolClass: "Class 9", school: "Jamnabai Narsee School" }], joined: daysAgo(110), status: "Active" },
  { id: "cu-13", name: "Lakshmi Menon", email: "lakshmi.m@example.com", phone: "+91 98XXX 10013", city: "Bengaluru", address: "67, 100 Ft Road, Indiranagar", pincode: "560038", children: [{ name: "Aditya", schoolClass: "Class 11", school: "Delhi Public School, East" }], joined: daysAgo(90), status: "Active" },
  { id: "cu-14", name: "Hiren Shah", email: "hiren.s@example.com", phone: "+91 98XXX 10014", city: "Gandhinagar", address: "22, Sector 2A", pincode: "382007", children: [{ name: "Nysa", schoolClass: "Class 2", school: "Shanti Asiatic School" }], joined: daysAgo(60), status: "Blocked" },
  { id: "cu-15", name: "Priyanka Nair", email: "priyanka.n@example.com", phone: "+91 98XXX 10015", city: "Bengaluru", address: "12, Whitefield Main Road", pincode: "560066", children: [{ name: "Ayaan", schoolClass: "Class 7", school: "Inventure Academy" }], joined: daysAgo(30), status: "Active" },
];

/* ---------- Orders ---------- */

const projectById = (id: string) => SEED_PROJECTS.find((p) => p.id === id)!;
const customerById = (id: string) => SEED_CUSTOMERS.find((c) => c.id === id)!;

const COURIER_FLOW: OrderStatus[] = ["Placed", "Confirmed", "In Progress", "Shipped", "Delivered"];
const PICKUP_FLOW: OrderStatus[] = ["Placed", "Confirmed", "In Progress", "Ready for Pickup", "Picked Up"];

export const flowFor = (method: "Courier" | "Pickup") => (method === "Courier" ? COURIER_FLOW : PICKUP_FLOW);

let txn = 48213;
function makeOrder(o: {
  id: string; customerId: string; items: [string, number][]; method: "Courier" | "Pickup"; pay: PaymentMethod; status: OrderStatus; age: number;
}): Order {
  const items: OrderItem[] = o.items.map(([pid, qty]) => {
    const p = projectById(pid);
    return { projectId: pid, name: p.name, image: p.image, price: p.price, qty };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryFee = o.method === "Courier" && subtotal < SEED_SETTINGS.freeCourierAbove ? SEED_SETTINGS.courierFee : 0;
  const commission = Math.round((subtotal * SEED_SETTINGS.commissionRate) / 100);
  const flow = flowFor(o.method);
  const stepIdx = o.status === "Cancelled" ? 1 : flow.indexOf(o.status);
  const history = flow.slice(0, stepIdx + 1).map((s, i) => ({ status: s, at: daysAgo(o.age - Math.min(i * 1, o.age), 10 + i) }));
  if (o.status === "Cancelled") history.push({ status: "Cancelled", at: daysAgo(Math.max(o.age - 1, 0), 15), note: "Cancelled by customer before production" } as never);
  const cust = customerById(o.customerId);
  const creatorId = projectById(o.items[0]![0]).creatorId;
  return {
    id: o.id,
    customerId: o.customerId,
    creatorId,
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    commissionRate: SEED_SETTINGS.commissionRate,
    commission,
    creatorEarning: subtotal - commission,
    deliveryMethod: o.method,
    address: o.method === "Courier" ? `${cust.address}, ${cust.city} ${cust.pincode}` : undefined,
    trackingNumber: o.method === "Courier" ? `PKDEMO${(7730120 + txn).toString()}IN` : undefined,
    courierPartner: o.method === "Courier" ? "DemoExpress Courier" : undefined,
    paymentMethod: o.pay,
    paymentStatus: o.status === "Cancelled" ? "Refunded" : o.pay === "COD" && !["Delivered", "Picked Up"].includes(o.status) ? "Pending (COD)" : "Paid",
    transactionId: `DEMO-TXN-${txn++}`,
    status: o.status,
    history,
    createdAt: daysAgo(o.age),
    expectedBy: daysAgo(o.age - 6),
    type: "Ready-made",
  };
}

export const SEED_ORDERS: Order[] = [
  makeOrder({ id: "PK-24051", customerId: "cu-05", items: [["pk-102", 1]], method: "Courier", pay: "UPI", status: "Delivered", age: 160 }),
  makeOrder({ id: "PK-24058", customerId: "cu-03", items: [["pk-111", 1]], method: "Pickup", pay: "Card", status: "Picked Up", age: 142 }),
  makeOrder({ id: "PK-24066", customerId: "cu-07", items: [["pk-191", 1]], method: "Courier", pay: "UPI", status: "Delivered", age: 128 }),
  makeOrder({ id: "PK-24073", customerId: "cu-10", items: [["pk-171", 1], ["pk-174", 1]], method: "Pickup", pay: "UPI", status: "Picked Up", age: 110 }),
  makeOrder({ id: "PK-24080", customerId: "cu-01", items: [["pk-101", 1]], method: "Courier", pay: "UPI", status: "Delivered", age: 96 }),
  makeOrder({ id: "PK-24087", customerId: "cu-12", items: [["pk-131", 1]], method: "Courier", pay: "Card", status: "Delivered", age: 84 }),
  makeOrder({ id: "PK-24094", customerId: "cu-04", items: [["pk-141", 2]], method: "Courier", pay: "COD", status: "Delivered", age: 70 }),
  makeOrder({ id: "PK-24102", customerId: "cu-13", items: [["pk-192", 1]], method: "Pickup", pay: "UPI", status: "Picked Up", age: 58 }),
  makeOrder({ id: "PK-24109", customerId: "cu-09", items: [["pk-161", 1]], method: "Courier", pay: "UPI", status: "Delivered", age: 45 }),
  makeOrder({ id: "PK-24117", customerId: "cu-08", items: [["pk-113", 1], ["pk-102", 1]], method: "Pickup", pay: "COD", status: "Picked Up", age: 33 }),
  makeOrder({ id: "PK-24125", customerId: "cu-06", items: [["pk-122", 1]], method: "Courier", pay: "Card", status: "Cancelled", age: 25 }),
  makeOrder({ id: "PK-24131", customerId: "cu-11", items: [["pk-104", 1]], method: "Courier", pay: "UPI", status: "Shipped", age: 6 }),
  makeOrder({ id: "PK-24138", customerId: "cu-02", items: [["pk-114", 1]], method: "Pickup", pay: "UPI", status: "Ready for Pickup", age: 5 }),
  makeOrder({ id: "PK-24142", customerId: "cu-01", items: [["pk-133", 1]], method: "Courier", pay: "UPI", status: "In Progress", age: 3 }),
  makeOrder({ id: "PK-24147", customerId: "cu-15", items: [["pk-151", 1]], method: "Courier", pay: "Card", status: "Confirmed", age: 2 }),
  makeOrder({ id: "PK-24150", customerId: "cu-07", items: [["pk-113", 2], ["pk-101", 1]], method: "Courier", pay: "COD", status: "Placed", age: 1 }),
  makeOrder({ id: "PK-24153", customerId: "cu-03", items: [["pk-102", 1]], method: "Pickup", pay: "UPI", status: "Placed", age: 0 }),
];

/* ---------- Custom requests & quotations ---------- */

export const SEED_REQUESTS: CustomRequest[] = [
  { id: "CR-1001", customerId: "cu-01", title: "Solar System Working Model – Class 5", categoryId: "science", schoolClass: "Class 5", description: "Working model where planets revolve around the Sun using a small motor. Should fit on a 2 x 2 ft board and include planet name labels. Needed for the annual science exhibition.", budgetMin: 800, budgetMax: 1500, neededBy: daysAgo(-12), deliveryPreference: "Pickup", city: "Ahmedabad", status: "Open", createdAt: daysAgo(3) },
  { id: "CR-1002", customerId: "cu-02", title: "Rainwater Harvesting – Class 7", categoryId: "environmental", schoolClass: "Class 7", description: "Model showing rooftop rainwater collection, filtration and recharge pit with actual water flow. Please add a small chart explaining each step.", budgetMin: 700, budgetMax: 1200, neededBy: daysAgo(-10), deliveryPreference: "Courier", city: "Gandhinagar", status: "Open", createdAt: daysAgo(4) },
  { id: "CR-1003", customerId: "cu-07", title: "Hydraulic Bridge – Class 8", categoryId: "physics", schoolClass: "Class 8", description: "Bascule-style bridge that opens and closes with syringes. Should be sturdy enough to demonstrate multiple times. Wooden finish preferred.", budgetMin: 1200, budgetMax: 2000, neededBy: daysAgo(-14), deliveryPreference: "Courier", city: "Bengaluru", status: "Open", createdAt: daysAgo(2) },
  { id: "CR-1004", customerId: "cu-03", title: "Human Digestive System – Class 6", categoryId: "biology", schoolClass: "Class 6", description: "3D model of the digestive system with clear labels for each organ, on a thermocol or MDF base. Bright colours please.", budgetMin: 600, budgetMax: 1000, neededBy: daysAgo(-5), deliveryPreference: "Pickup", city: "Surat", status: "Ordered", createdAt: daysAgo(9), acceptedQuotationId: "Q-5010", orderId: "PK-24144" },
  { id: "CR-1005", customerId: "cu-10", title: "Renewable Energy Model – Class 7", categoryId: "environmental", schoolClass: "Class 7", description: "One board showing solar, wind and hydro energy with working LEDs. Should be portable for carrying to school by bus.", budgetMin: 1000, budgetMax: 1800, neededBy: daysAgo(-18), deliveryPreference: "Courier", city: "Pune", status: "Open", createdAt: daysAgo(1) },
];

export const SEED_QUOTATIONS: Quotation[] = [
  { id: "Q-5001", requestId: "CR-1001", creatorId: "cr-01", price: 1299, days: 5, message: "I've made this model many times. Motorised revolution with a switch, painted planets and printed labels. Pickup from Satellite.", includes: ["Battery-operated motor", "Planet labels", "Explanation chart"], createdAt: daysAgo(2), status: "Submitted" },
  { id: "Q-5002", requestId: "CR-1001", creatorId: "cr-10", price: 1150, days: 6, message: "Can build on MDF with glow-in-the-dark planets. Local pickup in Navrangpura.", includes: ["Glow paint", "MDF base", "Viva questions sheet"], createdAt: daysAgo(2), status: "Submitted" },
  { id: "Q-5003", requestId: "CR-1001", creatorId: "cr-04", price: 1450, days: 7, message: "Premium version with gear-driven orbits at different speeds. Courier available from Surat.", includes: ["Gear-driven orbits", "Acrylic cover", "Spare batteries"], createdAt: daysAgo(1), status: "Submitted" },
  { id: "Q-5004", requestId: "CR-1002", creatorId: "cr-05", price: 949, days: 4, message: "Working flow with pump, filter layers in a transparent pit, and a chart. Well packed for courier.", includes: ["Mini water pump", "Transparent filter pit", "Step chart"], createdAt: daysAgo(3), status: "Submitted" },
  { id: "Q-5005", requestId: "CR-1002", creatorId: "cr-04", price: 1099, days: 5, message: "Gravity-fed version with a 3-storey house roof. Very sturdy.", includes: ["3-storey house", "Recharge pit", "Labelled parts"], createdAt: daysAgo(3), status: "Submitted" },
  { id: "Q-5006", requestId: "CR-1002", creatorId: "cr-01", price: 899, days: 6, message: "Simple and clean model, perfect for Class 7. Courier from Ahmedabad.", includes: ["Working water flow", "Explanation sheet"], createdAt: daysAgo(2), status: "Submitted" },
  { id: "Q-5007", requestId: "CR-1003", creatorId: "cr-04", price: 1799, days: 6, message: "Bascule bridge in pine wood with 4 syringes. Tested for 100+ lifts.", includes: ["Pine wood", "4 syringes", "Coloured water"], createdAt: daysAgo(1), status: "Submitted" },
  { id: "Q-5008", requestId: "CR-1003", creatorId: "cr-02", price: 1650, days: 7, message: "MDF build with LED traffic signals that turn red when bridge opens.", includes: ["LED signals", "MDF base", "Circuit diagram"], createdAt: daysAgo(1), status: "Submitted" },
  { id: "Q-5009", requestId: "CR-1004", creatorId: "cr-05", price: 899, days: 5, message: "Clay organs on thermocol, bright colours, labels.", includes: ["Clay organs", "Labels"], createdAt: daysAgo(8), status: "Declined" },
  { id: "Q-5010", requestId: "CR-1004", creatorId: "cr-10", price: 849, days: 4, message: "Raised MDF model with numbered labels and a process chart. Pickup or courier.", includes: ["MDF base", "Numbered labels", "Process chart"], createdAt: daysAgo(8), status: "Accepted" },
  { id: "Q-5011", requestId: "CR-1005", creatorId: "cr-05", price: 1499, days: 6, message: "Solar panel, mini windmill and water wheel lighting LEDs on a foldable board for easy carrying.", includes: ["Foldable board", "3 energy sources", "LEDs"], createdAt: daysAgo(1), status: "Submitted" },
  { id: "Q-5012", requestId: "CR-1005", creatorId: "cr-06", price: 1699, days: 5, message: "Adds a small display that shows which source is generating power.", includes: ["Voltage display", "Solar + wind + hydro", "Carry handle"], createdAt: daysAgo(0), status: "Submitted" },
  { id: "Q-5013", requestId: "CR-1005", creatorId: "cr-04", price: 1350, days: 7, message: "Simple, robust build with working windmill and solar LED.", includes: ["Windmill", "Solar LED", "Chart"], createdAt: daysAgo(0), status: "Submitted" },
];

// The accepted custom order for CR-1004
const customOrder: Order = {
  id: "PK-24144",
  customerId: "cu-03",
  creatorId: "cr-10",
  items: [{ name: "Custom: Human Digestive System – Class 6", image: "icon:Utensils", price: 849, qty: 1, custom: { requestId: "CR-1004", quotationId: "Q-5010" } }],
  subtotal: 849,
  deliveryFee: 0,
  total: 849,
  commissionRate: 12,
  commission: 102,
  creatorEarning: 747,
  deliveryMethod: "Pickup",
  paymentMethod: "UPI",
  paymentStatus: "Paid",
  transactionId: "DEMO-TXN-48190",
  status: "In Progress",
  history: [
    { status: "Placed", at: daysAgo(7, 10) },
    { status: "Confirmed", at: daysAgo(7, 14) },
    { status: "In Progress", at: daysAgo(5, 11) },
  ],
  createdAt: daysAgo(7),
  expectedBy: daysAgo(-1),
  type: "Custom",
};
SEED_ORDERS.splice(SEED_ORDERS.length - 3, 0, customOrder);

export const SEED_PAYOUTS: Payout[] = [
  { id: "PO-3001", creatorId: "cr-01", amount: 1230, status: "Paid", requestedAt: daysAgo(80), paidAt: daysAgo(78), reference: "DEMO-UTR-88120" },
  { id: "PO-3002", creatorId: "cr-04", amount: 1055, status: "Paid", requestedAt: daysAgo(120), paidAt: daysAgo(118), reference: "DEMO-UTR-88121" },
  { id: "PO-3003", creatorId: "cr-06", amount: 2199, status: "Paid", requestedAt: daysAgo(110), paidAt: daysAgo(108), reference: "DEMO-UTR-88122" },
  { id: "PO-3004", creatorId: "cr-10", amount: 1143, status: "Paid", requestedAt: daysAgo(70), paidAt: daysAgo(69), reference: "DEMO-UTR-88123" },
  { id: "PO-3005", creatorId: "cr-05", amount: 1142, status: "Processing", requestedAt: daysAgo(4) },
  { id: "PO-3006", creatorId: "cr-09", amount: 1231, status: "Requested", requestedAt: daysAgo(1) },
];
