import type {
  Category,
  Product,
  Workshop,
  GalleryItem,
  SiteSettingsBundle,
} from "@/types";

export const DEFAULT_CATEGORIES: Omit<Category, "id" | "createdAt">[] = [
  {
    name: "Robotics Kits",
    slug: "robotics-kits",
    description:
      "Modular rover chassis, autonomous navigation kits, and programmable robotics platforms.",
    sortOrder: 1,
  },
  {
    name: "Drone Kits",
    slug: "drone-kits",
    description:
      "Programmable quadcopter frames, flight controllers, and aerodynamics learning hardware.",
    sortOrder: 2,
  },
  {
    name: "Arduino & ESP32",
    slug: "arduino-esp32",
    description:
      "Microcontroller starter bundles, Wi-Fi/BLE IoT nodes, and embedded firmware kits.",
    sortOrder: 3,
  },
  {
    name: "Electronic Components",
    slug: "electronic-components",
    description:
      "Precision sensors, actuators, motor drivers, OLED displays, and prototyping parts.",
    sortOrder: 4,
  },
  {
    name: "DIY Projects",
    slug: "diy-projects",
    description:
      "Weekend hardware builds, smart automation modules, and maker project kits.",
    sortOrder: 5,
  },
  {
    name: "STEM Educational Kits",
    slug: "stem-educational-kits",
    description:
      "Classroom-ready hands-on STEM kits designed for schools, labs, and guided workshops.",
    sortOrder: 6,
  },
];

export const DEFAULT_PRODUCTS: Omit<Product, "id" | "createdAt" | "updatedAt" | "categoryName">[] = [
  {
    slug: "curio-rover-pro-robotics-kit",
    name: "CurioRover Alpha — 4WD Autonomous Robotics Kit (Sample)",
    categorySlug: "robotics-kits",
    shortDescription:
      "Sample modular 4WD robotics chassis with ultrasonic obstacle sensing and motor driver architecture.",
    description:
      "Sample catalog entry: Built to demonstrate our modular robotics platform. Designed for students and makers learning motor control, sensor fusion, and autonomous path logic. Final specifications, pricing, and stock levels can be updated directly from the Admin Dashboard.",
    priceInr: 3499,
    stock: 15,
    isSampleData: true,
    featured: true,
    images: ["/images/product-robotics-kit.jpg"],
    specs: [
      { label: "Catalog Status", value: "Sample Placeholder Specification" },
      { label: "Drive Architecture", value: "4WD DC Geared Motors + Dual H-Bridge" },
      { label: "Controller Compatibility", value: "Arduino Uno / ESP32 DevKit" },
      { label: "Chassis Material", value: "Anodized Aluminum & Matte Composite" },
      { label: "Power Input", value: "7.4V – 11.1V Li-Ion Battery Pack" },
    ],
    inTheBox: [
      "4WD Matte Anodized Chassis Plates & Stand-offs",
      "4x Geared Motors with High-Grip Wheels",
      "Dual-Channel Motor Driver Module",
      "Ultrasonic Distance Sensor + Servo Bracket",
      "Jumper Harness & Assembly Fastener Kit",
    ],
  },
  {
    slug: "aeroframe-q4-programmable-drone-kit",
    name: "AeroFrame Q4 — Programmable Drone DIY Kit (Sample)",
    categorySlug: "drone-kits",
    shortDescription:
      "Sample carbon-fiber quadcopter kit built for learning flight dynamics, PID tuning, and brushless propulsion.",
    description:
      "Sample catalog entry: An educational quadcopter platform crafted for hands-on aerodynamics and flight controller workshops. Replace with final CurioVentors SKU specs and pricing in the Admin Dashboard.",
    priceInr: 6999,
    stock: 8,
    isSampleData: true,
    featured: true,
    images: ["/images/product-drone-kit.jpg"],
    specs: [
      { label: "Catalog Status", value: "Sample Placeholder Specification" },
      { label: "Frame Class", value: "210mm Carbon-Fiber X-Frame" },
      { label: "Propulsion", value: "4x Brushless Motors + ESC Array" },
      { label: "Flight Controller", value: "IMU 6-Axis Programmable FC" },
      { label: "Recommended Skill Level", value: "Intermediate / Workshop Guided" },
    ],
    inTheBox: [
      "Carbon-Fiber Quadcopter Frame Plates & Arms",
      "Flight Controller Board with Anti-Vibration Mounts",
      "4x Brushless Motors & Matched Propellers",
      "Power Distribution Harness & Battery Strap",
      "Hex Driver & Hardware Pack",
    ],
  },
  {
    slug: "esp32-iot-studio-starter-kit",
    name: "CoreNode ESP32 — IoT & Embedded Studio Kit (Sample)",
    categorySlug: "arduino-esp32",
    shortDescription:
      "Sample Wi-Fi & BLE microcontroller development bundle with OLED readout, breadboard, and environmental sensors.",
    description:
      "Sample catalog entry: Everything required to prototype wireless telemetry, smart dashboards, and embedded firmware in C++ or MicroPython. Update exact SKU details from the Admin Dashboard.",
    priceInr: 1899,
    stock: 24,
    isSampleData: true,
    featured: true,
    images: ["/images/product-esp32-kit.jpg"],
    specs: [
      { label: "Catalog Status", value: "Sample Placeholder Specification" },
      { label: "MCU", value: "Dual-Core ESP32 (Wi-Fi + BLE)" },
      { label: "Display", value: "0.96-inch I2C Monochrome OLED" },
      { label: "Programming Interface", value: "USB-C Serial Bridge" },
      { label: "Firmware Support", value: "Arduino IDE / ESP-IDF / MicroPython" },
    ],
    inTheBox: [
      "ESP32 Development Board (Pre-soldered Headers)",
      "0.96\" OLED Display Module",
      "400-Point Precision Breadboard",
      "Braided Male-to-Male & Male-to-Female Jumper Set",
      "USB-C Data Cable & Quick-Start Pinout Card",
    ],
  },
  {
    slug: "precision-sensor-actuator-bench-pack",
    name: "BenchPack 32 — Sensors & Actuators Component Kit (Sample)",
    categorySlug: "electronic-components",
    shortDescription:
      "Sample laboratory assortment of micro servos, I2C sensors, MOSFET drivers, and prototyping passives.",
    description:
      "Sample catalog entry: Curated electronics component tray for robotics labs, college project teams, and rapid hardware iteration. Editable via the Admin Dashboard.",
    priceInr: 1299,
    stock: 30,
    isSampleData: true,
    featured: true,
    images: ["/images/product-components.jpg"],
    specs: [
      { label: "Catalog Status", value: "Sample Placeholder Specification" },
      { label: "Modules Included", value: "32 Precision Sensor & Actuator Parts" },
      { label: "Logic Voltage", value: "3.3V / 5V Compatible" },
      { label: "Storage", value: "Compartmentalized Anti-Static Case" },
    ],
    inTheBox: [
      "2x Micro Metal-Gear Servo Motors",
      "Temperature, Humidity & Motion Sensors",
      "MOSFET Switch & Relay Control Modules",
      "Precision Resistor, LED & Tactile Switch Assortment",
      "Color-Coded JST & Dupont Connectors",
    ],
  },
  {
    slug: "smart-desk-telemetry-diy-project",
    name: "PulseClock — DIY Smart Telemetry Desk Build (Sample)",
    categorySlug: "diy-projects",
    shortDescription:
      "Sample weekend DIY hardware project combining microcontroller control, OLED graphics, and rotary input.",
    description:
      "Sample catalog entry: A focused hands-on DIY build that teaches enclosure assembly, rotary encoder interrupts, and clean PCB wiring.",
    priceInr: 1599,
    stock: 12,
    isSampleData: true,
    featured: false,
    images: ["/images/product-esp32-kit.jpg"],
    specs: [
      { label: "Catalog Status", value: "Sample Placeholder Specification" },
      { label: "Build Time", value: "2 – 3 Hours" },
      { label: "Soldering Required", value: "Minimal / Modular Headers" },
      { label: "Enclosure", value: "Matte Charcoal Laser-Cut Housing" },
    ],
    inTheBox: [
      "Pre-flashed Microcontroller & OLED Screen",
      "Rotary Encoder with Machined Cap",
      "Matte Charcoal Enclosure Kit",
      "USB-C Power Cable & Wiring Guide",
    ],
  },
  {
    slug: "curiolab-stem-explorer-kit",
    name: "CurioLab — Hands-On STEM Explorer Kit (Sample)",
    categorySlug: "stem-educational-kits",
    shortDescription:
      "Sample classroom-ready modular circuit & renewable energy kit built for foundational STEM discovery.",
    description:
      "Sample catalog entry: Designed for school innovation labs and young builders to experiment safely with circuits, solar energy, and mechanical motion.",
    priceInr: 2199,
    stock: 20,
    isSampleData: true,
    featured: true,
    images: ["/images/product-stem-kit.jpg"],
    specs: [
      { label: "Catalog Status", value: "Sample Placeholder Specification" },
      { label: "Target Age", value: "10+ Years / Grades 5–10" },
      { label: "Safety", value: "Low-Voltage 5V Protected Rails" },
      { label: "Guided Experiments", value: "12+ Modular Circuit Challenges" },
    ],
    inTheBox: [
      "Modular Snap-Connect Circuit Baseplate",
      "Solar Cell, DC Motor & LED Array Blocks",
      "Protective Carrying Case",
      "Illustrated Experiment Workbook",
    ],
  },
];

export const DEFAULT_WORKSHOPS: Omit<Workshop, "id" | "updatedAt">[] = [
  {
    slug: "autonomous-robotics-workshop",
    title: "Autonomous Robotics Workshop",
    category: "Robotics Workshops",
    description:
      "Students engineer a working robotic vehicle from chassis assembly to sensor-guided obstacle navigation, bridging mechanical design with real-time control logic.",
    skills: [
      "Chassis assembly & gear mechanics",
      "H-Bridge motor control & PWM",
      "Ultrasonic & IR sensor calibration",
      "Autonomous decision algorithms",
    ],
    duration: "Configurable (Half-Day / Full-Day / Bootcamp)",
    ageGroup: "Grades 6–12 & Engineering Students",
    bannerUrl: null,
    isFeatured: true,
    sortOrder: 1,
  },
  {
    slug: "drone-building-aerodynamics-workshop",
    title: "Drone-Building & Flight Systems Workshop",
    category: "Drone Workshops",
    description:
      "A deep dive into multi-rotor aerodynamics, brushless propulsion, flight controller calibration, and safe operational testing guided by CurioVentors mentors.",
    skills: [
      "Quadcopter frame kinematics",
      "Brushless motor & ESC pairing",
      "Flight controller & IMU tuning",
      "Telemetry & flight safety protocols",
    ],
    duration: "Configurable (1–2 Day Intensive)",
    ageGroup: "Grades 8–12 & College Teams",
    bannerUrl: null,
    isFeatured: true,
    sortOrder: 2,
  },
  {
    slug: "arduino-esp32-embedded-workshop",
    title: "Arduino & ESP32 Embedded Systems Workshop",
    category: "Arduino Workshops",
    description:
      "Participants program microcontrollers from scratch, wire real hardware peripherals, and build connected IoT prototypes using C++ and sensor interfaces.",
    skills: [
      "Digital & analog I/O interfacing",
      "I2C / SPI sensor communication",
      "Wi-Fi / BLE IoT prototyping",
      "Embedded debugging fundamentals",
    ],
    duration: "Configurable (Single Session / Multi-Week Track)",
    ageGroup: "Grades 7–12 & University Freshers",
    bannerUrl: null,
    isFeatured: true,
    sortOrder: 3,
  },
  {
    slug: "hands-on-electronics-prototyping",
    title: "Hands-On Electronics & Circuit Lab",
    category: "Electronics Workshops",
    description:
      "Demystify how real electronic devices operate through breadboard prototyping, multimeter diagnostics, transistor switching, and clean circuit design.",
    skills: [
      "Reading schematics & datasheets",
      "Breadboarding & circuit diagnostics",
      "Transistor, relay & LED drivers",
      "Safe soldering & hardware testing",
    ],
    duration: "Configurable (Half-Day / Full-Day)",
    ageGroup: "Grades 5–12 & Makers",
    bannerUrl: null,
    isFeatured: true,
    sortOrder: 4,
  },
  {
    slug: "stem-innovation-sprint",
    title: "STEM Learning & Innovation Sprint",
    category: "STEM Learning Sessions",
    description:
      "Collaborative problem-solving sessions where student teams ideate, prototype, and pitch practical hardware solutions to real-world engineering challenges.",
    skills: [
      "Design thinking & rapid prototyping",
      "Team engineering workflows",
      "Hardware-software integration",
      "Technical demonstration & pitching",
    ],
    duration: "Configurable (Institution Custom Format)",
    ageGroup: "Schools & Colleges (Custom Cohorts)",
    bannerUrl: null,
    isFeatured: false,
    sortOrder: 5,
  },
];

export const DEFAULT_GALLERY_ITEMS: Omit<GalleryItem, "id" | "createdAt">[] = [
  {
    title: "Robotics Assembly Session — Photo Slot 01",
    caption: "Awaiting real CurioVentors workshop photograph (upload via Admin Dashboard).",
    eventCategory: "Robotics Workshop",
    imageUrl: null,
    isPlaceholder: true,
    sortOrder: 1,
  },
  {
    title: "Drone Engineering Lab — Photo Slot 02",
    caption: "Awaiting real CurioVentors workshop photograph (upload via Admin Dashboard).",
    eventCategory: "Drone Workshop",
    imageUrl: null,
    isPlaceholder: true,
    sortOrder: 2,
  },
  {
    title: "Arduino & ESP32 Coding Bench — Photo Slot 03",
    caption: "Awaiting real CurioVentors workshop photograph (upload via Admin Dashboard).",
    eventCategory: "Arduino & IoT",
    imageUrl: null,
    isPlaceholder: true,
    sortOrder: 3,
  },
  {
    title: "Hands-On Circuit Prototyping — Photo Slot 04",
    caption: "Awaiting real CurioVentors workshop photograph (upload via Admin Dashboard).",
    eventCategory: "Electronics Lab",
    imageUrl: null,
    isPlaceholder: true,
    sortOrder: 4,
  },
  {
    title: "School STEM Innovation Showcase — Photo Slot 05",
    caption: "Awaiting real CurioVentors workshop photograph (upload via Admin Dashboard).",
    eventCategory: "STEM Bootcamp",
    imageUrl: null,
    isPlaceholder: true,
    sortOrder: 5,
  },
  {
    title: "Student Hardware Demo Day — Photo Slot 06",
    caption: "Awaiting real CurioVentors workshop photograph (upload via Admin Dashboard).",
    eventCategory: "Robotics Workshop",
    imageUrl: null,
    isPlaceholder: true,
    sortOrder: 6,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsBundle = {
  achievements: {
    studentsTaught: 200,
    studentsLabel: "Students Taught",
    workshopsConducted: 4,
    workshopsLabel: "Workshops Conducted",
    handsOnPercent: 100,
    handsOnLabel: "Hands-On Building Focus",
  },
  homepage: {
    heroHeadline: "TURN CURIOSITY INTO CREATION.",
    heroSubheadline:
      "From robotics kits to hands-on innovation, we empower the next generation of creators to build, experiment and innovate.",
    introHeading: "WE DON'T JUST TEACH TECHNOLOGY. WE BUILD IT.",
    introBody:
      "CurioVentors creates hands-on learning experiences through robotics, electronics, drones, and innovative DIY projects—bridging the gap between textbook theory and real-world engineering.",
    workshopHeading: "LEARNING BEYOND THE CLASSROOM.",
    workshopBody:
      "We partner with schools and colleges to run practical robotics, drone-building, Arduino, and electronics workshops where every participant builds hardware with their own hands.",
    finalCtaHeadline: "YOUR NEXT BIG IDEA STARTS HERE.",
  },
  contact: {
    emailPlaceholder: "hello@curioventors.example",
    phonePlaceholder: "+91 00000 00000 (Placeholder)",
    whatsappUrl: "https://wa.me/910000000000",
    instagramUrl: "https://instagram.com/curioventors",
    instagramHandle: "@curioventors",
    locationNote: "India — Campus Workshops & Pan-India Kit Delivery (Editable in Admin)",
    isPlaceholder: true,
  },
  store: {
    codEnabled: process.env.NEXT_PUBLIC_ENABLE_COD !== "false",
    flatShippingInr: Number(process.env.SHIPPING_FLAT_RATE_INR || 99),
    freeShippingThresholdInr: Number(process.env.FREE_SHIPPING_THRESHOLD_INR || 1999),
    upiIdPlaceholder: "",
  },
};
