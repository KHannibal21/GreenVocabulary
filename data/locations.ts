// data/locations.ts

export interface GreenLocation {
  id: string;
  category:
    | 'park'
    | 'recycling'
    | 'water'
    | 'ecoShop'
    | 'communityGarden'
    | 'renewableEnergy'
    | 'ecoEducation'
    | 'bikeSharing'
    | 'organicMarket'
    | 'composting'
    | 'volunteer'
    | 'ecoFriendlyCafe'
    | 'waterQuality';
  latitude: number;
  longitude: number;
  titleEn: string;
  descriptionEn: string;
  vocabulary: string[];
  addressEn: string;
  openHours?: string;
  image?: string;
}

const locations: GreenLocation[] = [
  // ====================
  // PARKS & GARDENS
  // ====================
  {
    id: '1',
    category: 'park',
    latitude: 44.840502,
    longitude: 65.494215,
    titleEn: 'Central City Park (Abai Park)',
    descriptionEn:
      'The main green space of Kyzylorda with centuries-old oaks, flower beds, a pond, and walking paths. An ideal place to learn about urban biodiversity and the importance of urban forests.',
    vocabulary: ['biodiversity', 'habitat', 'deciduous', 'urban forest'],
    addressEn: 'Abai Avenue, city center',
    openHours: '06:00–22:00',
    image: 'https://welcome.kz/en/assets/images/products/0_gallery/assets/galleries/879/_thumbs/medium_579-1000082939-large.jpeg',
  },
  {
    id: '5',
    category: 'park',
    latitude: 44.828551,
    longitude: 65.499011,
    titleEn: 'Youth Eco Park (Zhasyl Zhastar)',
    descriptionEn:
      'A recently opened park with solar-powered lighting, young trees, and educational boards about renewable energy. Perfect for learning about afforestation and green technologies.',
    vocabulary: ['renewable energy', 'solar power', 'afforestation', 'green technology'],
    addressEn: 'Microdistrict Shugyla, near School No. 23',
    openHours: '24/7',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRn2gWn0HXybgOPlO01SZ2jsJEIET8CyrKvdpo-7ErvTQgq8YIEQkecZUI9&s=10',
  },
  {
    id: '16',
    category: 'park',
    latitude: 44.842100,
    longitude: 65.468500,
    titleEn: 'Syr Darya Riverside Botanical Corner',
    descriptionEn:
      'A small botanical garden along the riverbank featuring native drought-resistant plants and a collection of medicinal herbs. Great for studying xeriscaping and biodiversity conservation.',
    vocabulary: ['xeriscaping', 'native species', 'medicinal plants', 'conservation'],
    addressEn: 'Embankment, near the Central Bridge',
    openHours: '08:00–20:00',
    image: 'https://i.ytimg.com/vi/-Fl5UkEgtMI/sddefault.jpg',
  },

  // ====================
  // RECYCLING POINTS
  // ====================
  {
    id: '2',
    category: 'recycling',
    latitude: 44.843720,
    longitude: 65.488340,
    titleEn: 'EcoRecycle Station #1 - Central',
    descriptionEn:
      'Collection point for plastic, glass, paper, and aluminium. Learn how proper waste sorting reduces your carbon footprint and supports circular economy.',
    vocabulary: ['recycling', 'carbon footprint', 'waste sorting', 'circular economy'],
    addressEn: 'Zheltoksan Street 15',
    openHours: '09:00–18:00 (Mon–Sat)',
    image: 'https://kazpravda.kz/media/news/2025/02/22/36.jpeg',
  },
  {
    id: '9',
    category: 'recycling',
    latitude: 44.839210,
    longitude: 65.485600,
    titleEn: 'Recycling Station #2 - Plastic & Glass',
    descriptionEn:
      'Specialises in PET bottles and glass containers. The materials are sent to a processing plant in Shymkent. A good place to understand the life cycle of packaging.',
    vocabulary: ['PET recycling', 'upcycling', 'landfill diversion', 'life cycle assessment'],
    addressEn: 'Tole bi Street 42',
    openHours: '10:00–17:00 (Mon–Fri)',
    image: 'https://avatars.mds.yandex.net/get-altay/17021023/2a00000199355a7b41da8173813d305aefe8/L_height',
  },
  {
    id: '14',
    category: 'recycling',
    latitude: 44.871200,
    longitude: 65.523500,
    titleEn: 'E-Waste Collection Point',
    descriptionEn:
      'Specialised facility for electronic waste - batteries, old phones, and small appliances. Hazardous components are safely extracted, and valuable metals are recovered.',
    vocabulary: ['e-waste', 'hazardous waste', 'urban mining', 'heavy metals'],
    addressEn: 'Industrial Zone, 2nd Passage',
    openHours: '10:00–16:00 (Tue, Thu, Sat)',
    image: 'https://cleanmanagement.com/wp-content/uploads/2024/05/AdobeStock_500968458.jpeg',
  },

  // ====================
  // WATER & RIVER ZONES
  // ====================
  {
    id: '3',
    category: 'water',
    latitude: 44.843500,
    longitude: 65.466500,
    titleEn: 'Syr Darya River Embankment (Central)',
    descriptionEn:
      'Protected riverbank zone with reed beds and aquatic plants. Observe water birds and learn about freshwater ecosystems and the importance of riparian buffers.',
    vocabulary: ['ecosystem', 'aquatic', 'conservation', 'riparian'],
    addressEn: 'Embankment from Central Bridge to Railway Bridge',
    openHours: '24/7',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqBvnZENVU-96fzKndDF3aaKe4vqCBSQ3DziViO9YNQM2TZYR0rcrBSaLF&s=10',
  },
  {
    id: '6',
    category: 'water',
    latitude: 44.815300,
    longitude: 65.452100,
    titleEn: 'Syr Darya Wetlands Observation Point',
    descriptionEn:
      'A bird-watching hide on the southern edge of the city. The wetlands host migratory species such as herons and sandpipers. An excellent spot for studying wetland ecology.',
    vocabulary: ['wetland', 'migratory birds', 'estuary', 'brackish water'],
    addressEn: 'Southern outskirts, follow dirt road after Dachny settlement',
    openHours: 'daylight hours',
    image: 'https://avatars.mds.yandex.net/get-altay/17843434/2a0000019b428f2c9715a9bb2c46b1bb2273/L_height',
  },
  {
    id: '18',
    category: 'water',
    latitude: 44.846800,
    longitude: 65.464200,
    titleEn: 'City Beach & Water Quality Monitoring Station',
    descriptionEn:
      'Popular summer recreation area. A small station measures pH, turbidity, and dissolved oxygen levels. Interactive panels explain how pollution affects aquatic life.',
    vocabulary: ['water quality', 'turbidity', 'dissolved oxygen', 'pH level'],
    addressEn: 'City Beach, near the new amphitheatre',
    openHours: 'Beach: 08:00–21:00; Monitoring station: 10:00–18:00',
    image: 'https://avatars.mds.yandex.net/get-altay/9114271/2a0000018fe0b6995f73cb7e861a2239e499/orig',
  },

  // ====================
  // ECO SHOPS
  // ====================
  {
    id: '4',
    category: 'ecoShop',
    latitude: 44.833500,
    longitude: 65.511200,
    titleEn: 'GreenMart Eco-shop',
    descriptionEn:
      'Zero-waste store offering organic food, household goods, and personal care products. Bring your own containers! Learn about sustainable consumption and the zero-waste lifestyle.',
    vocabulary: ['sustainable', 'organic', 'zero waste', 'bulk shopping'],
    addressEn: 'Microdistrict Merey, Building 7A',
    openHours: '09:00–20:00',
    image: 'https://avatars.mds.yandex.net/get-altay/14067398/2a000001926a32452634e2e5a35ee20ade24/orig',
  },
  {
    id: '20',
    category: 'ecoShop',
    latitude: 44.845100,
    longitude: 65.497500,
    titleEn: 'EcoLife - Package-Free Store',
    descriptionEn:
      'A small shop selling unpackaged grains, nuts, spices, and ecological cleaning products. Workshops on making DIY household cleaners are held every Saturday.',
    vocabulary: ['package-free', 'DIY cleaners', 'biodegradable', 'refill station'],
    addressEn: 'Kabanbay Batyr Street 33',
    openHours: '10:00–19:00 (closed Sunday)',
    image: 'https://yandex-images.clstorage.net/OD5K6F083/9aa284Bj/IDbZCb-8hgKV9BVdskmx5-9Xmwqu4BiCAK0xTDUVbkMzH8oxQ8qkGepLrXckaA4jwT5Hy0PXR2YX2qt7Dc9Q0jFiWCkLaDZGdcDFabZ9ASKeNurPKvCp8xQ-Iu9j9z3ghO1IgpE6oPwfLnnWwbyopMAcMHwEIzFzUI8KTNgKYnKSFwi-iMgmQGeUdH3DbHH3fUPJyx2SO4FFLIAvw3W8s0ZvG7JBqxLNXH65MYPfakdUjTO9xdBS0ZBfWS-ZuSOQs5VZnOvZBoOUleXMQx5ypKwyeTpuwgrylX5xreGUfDPUb2mxk1shf148uHJhvCtnhI9wvjRCASIRfnusO5iBs0Im2K8YaqVwdKQU7AJtYQUu8PgYr1A6gBXvgd4QpV6QBuyoYTKqAh2P_xhiYp_7hlVvcK8mgSNQkn3LDLnLUvKCVcmvKsjGc8T3ZdwSP0Onz8JLqk1iCnMnbVOtoVQPINXvW-DxaRIPzb9ZYVPcigR3nBPMxHMAg6Keag-aCqJxI1e6D5hJVkCU5eQe4PwSZO4huij_EtqDtL9zbdDnvtC1H7jBcnkSPd39u2EAjxp2BF7Tb0dwE3Ggr2nM-KghooHV6b1ZWiTRBGeFzfBdA9dOovmoDoMp8xde8mzydEzDN59IcCOZQdwuDAqhA32qB7b9AOx14zFQIv0LnRm6gAKgJbks-3oWc3TkZD8xDdOFDpH4qG6AGOE1TuPc4YUMIjWO2cMw2yHv7RwacnIfO7S3XgHcJiNBweLf-544WFDSgdc47rhqZAFHNXfdo97RRSyjaRptULnwlDyiPgCH75BWjfoyY2tw320tGhCQLYg0NG9QbITjQrKAr5kO6frwwOFH6Q-bW-ShdOcUXtL-8KV9I-p7rhM4YqUsQg4iZ75Q937YABB70L-d7EqRA52LlebeIjy0EVNRUP9YXqpb47CiFNh8WillgKd3JZxz7XG0voD4quwRylGWfUEsUSees',
  },

  // ====================
  // COMMUNITY GARDENS
  // ====================
  {
    id: '7',
    category: 'communityGarden',
    latitude: 44.825600,
    longitude: 65.508900,
    titleEn: "Community Organic Garden 'Zhasyl Oasis'",
    descriptionEn:
      'Managed by local volunteers, this garden grows vegetables, herbs, and flowers without chemical pesticides. A living classroom for organic farming and permaculture.',
    vocabulary: ['organic farming', 'permaculture', 'composting', 'food miles'],
    addressEn: 'Microdistrict Akmeshit, behind School No. 12',
    openHours: 'daylight, volunteers welcome on weekends',
    image: 'https://khabar.kz/media/k2/items/cache/b62aafe919655d65de1a42516776decb_L.jpg?t=20240617_031508',
  },
  {
    id: '13',
    category: 'communityGarden',
    latitude: 44.851200,
    longitude: 65.509800,
    titleEn: 'Railway Garden - Urban Farm',
    descriptionEn:
      'A reclaimed plot near the railway tracks transformed into an urban farm with raised beds and a small greenhouse. Focus on soil remediation and urban agriculture.',
    vocabulary: ['urban agriculture', 'soil remediation', 'raised beds', 'greenhouse'],
    addressEn: 'Near the old railway depot, access from Aiteke Bi Street',
    openHours: '06:00–20:00',
    image: 'https://kzvesti.kz/wp-content/uploads/2023/09/img_20230908_182229-2048x1536.jpg',
  },

  // ====================
  // RENEWABLE ENERGY SITES
  // ====================
  {
    id: '8',
    category: 'renewableEnergy',
    latitude: 44.841800,
    longitude: 65.491200,
    titleEn: 'Solar Panel Installation at School-Lyceum No. 7',
    descriptionEn:
      'The school rooftop hosts a 20 kW photovoltaic system. An information board in the schoolyard explains how solar panels work and displays real-time energy generation.',
    vocabulary: ['photovoltaic', 'solar array', 'grid-tied', 'energy transition'],
    addressEn: 'School-Lyceum No. 7, Tauelsizdik Street 50',
    openHours: 'Visits by appointment only',
    image: 'https://www.meibes.kz/assets/images/objects/kz/02.jpg',
  },
  {
    id: '19',
    category: 'renewableEnergy',
    latitude: 44.802100,
    longitude: 65.551200,
    titleEn: 'Kyzylorda Renewable Energy Park',
    descriptionEn:
      'Demonstration site with a small wind turbine, solar trackers, and a biogas digester. Interactive exhibits explain the potential of renewable sources in the region.',
    vocabulary: ['wind turbine', 'biogas', 'solar tracker', 'carbon neutral'],
    addressEn: 'Outskirts, 3 km along the highway to Shymkent',
    openHours: '09:00–17:00 (Mon–Fri)',
    image: 'https://kge.kz/wp-content/uploads/2018/12/1.1.jpg',
  },

  // ====================
  // ECO EDUCATION CENTERS
  // ====================
  {
    id: '10',
    category: 'ecoEducation',
    latitude: 44.844500,
    longitude: 65.487800,
    titleEn: "Eco Education Center 'Green Future'",
    descriptionEn:
      'Housed in the city library, this center offers workshops, lectures, and a library of environmental literature. Topics include climate change, waste management, and sustainable living.',
    vocabulary: ['climate change', 'sustainable development', 'eco-literacy', 'workshop'],
    addressEn: 'City Library, 2nd floor, Dostyk Street 10',
    openHours: '10:00–18:00 (Mon–Sat)',
    image: 'https://aiu.kz/media/news/2025/11/28/cp_2419350235661ed0d2c22097.02155220_Cropped_Image_5.png',
  },

  // ====================
  // BIKE SHARING STATIONS
  // ====================
  {
    id: '11',
    category: 'bikeSharing',
    latitude: 44.846000,
    longitude: 65.490000,
    titleEn: 'Bike Sharing Station - Nurzhol Boulevard',
    descriptionEn:
      'Part of the city\'s green mobility programme. Rent a bike to explore the river embankment car-free. Reduces emissions and promotes healthy lifestyle.',
    vocabulary: ['green mobility', 'carbon emission', 'active transport', 'bike-sharing'],
    addressEn: 'Nurzhol Boulevard, near the fountain',
    openHours: '24/7 (rental via app)',
    image: 'https://avatars.mds.yandex.net/get-altay/8093564/2a00000187ea33d0c5e78360f2068b04a95b/XXL_height',
  },
  {
    id: '22',
    category: 'bikeSharing',
    latitude: 44.830500,
    longitude: 65.462100,
    titleEn: 'Bike Station - South Embankment',
    descriptionEn:
      'Conveniently located at the southern end of the embankment. Ideal for cycling to the wetlands observation point.',
    vocabulary: ['cycle path', 'zero emission', 'sustainable transport'],
    addressEn: 'Embankment, near the boat station',
    openHours: '24/7',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5xWvaJXh9934R3BqHlUhrdfA-aiOR9x6pS3tHAtf0e8IXqT3ij6auSsM&s=10',
  },

  // ====================
  // ORGANIC MARKETS
  // ====================
  {
    id: '12',
    category: 'organicMarket',
    latitude: 44.821000,
    longitude: 65.505000,
    titleEn: "Farmers Organic Market 'Taza Onim'",
    descriptionEn:
      'Weekly market where local farmers sell organic fruits, vegetables, dairy, and honey. All produce is certified free of synthetic pesticides. A hub for sustainable food systems.',
    vocabulary: ['organic certification', 'local food', 'food sovereignty', 'agroecology'],
    addressEn: 'Microdistrict Saulet, next to the Sports Palace',
    openHours: 'Saturday 08:00–14:00',
    image: 'https://img2.kapital.kz/61l_g-8UBOA/el:true/rs:fit:2160/dpr:1/f:webp/czM6Ly9rYXBpdGFsLXN0YXRpYy9pbWcvMDhmNzBmOWRlZmQ4NzE0ZjhiZGYzYTZlNjU4ZTI5ZWQvMDhmNzBmOWRlZmQ4NzE0ZjhiZGYzYTZlNjU4ZTI5ZWQucG5n',
  },

  // ====================
  // COMPOSTING SITES
  // ====================
  {
    id: '15',
    category: 'composting',
    latitude: 44.865400,
    longitude: 65.518000,
    titleEn: 'City Composting Site (Pilot Project)',
    descriptionEn:
      'A pilot project turning organic waste from parks and markets into nutrient-rich compost. Visitors can see the composting process and take free compost for their gardens.',
    vocabulary: ['aerobic decomposition', 'humus', 'organic waste', 'circular economy'],
    addressEn: 'Municipal Services Yard, Promyshlennaya Street',
    openHours: '08:00–17:00 (Mon–Fri)',
    image: 'https://eaglevalleynews.com/wp-content/uploads/sites/37/2026/01/41451057_web1_260205-SAA-Chase-community-compost_1.jpg',
  },

  // ====================
  // VOLUNTEER & CLEANUP SITES
  // ====================
  {
    id: '17',
    category: 'volunteer',
    latitude: 44.840200,
    longitude: 65.467800,
    titleEn: 'River Cleanup Volunteer Point',
    descriptionEn:
      'Meeting spot for monthly riverbank clean-ups organised by the NGO "EcoDos". Gloves, bags, and refreshments provided. Great way to practice active citizenship.',
    vocabulary: ['volunteerism', 'litter picking', 'stewardship', 'civic engagement'],
    addressEn: 'Embankment, near the pedestrian bridge',
    openHours: 'Check EcoDos social media for event times',
    image: 'https://t3.ftcdn.net/jpg/03/75/95/86/360_F_375958627_L2gtowc3dMqUAu4XGcg2VAawiAfcM4vX.jpg',
  },

  // ====================
  // ECO-FRIENDLY CAFES
  // ====================
  {
    id: '21',
    category: 'ecoFriendlyCafe',
    latitude: 44.847500,
    longitude: 65.485200,
    titleEn: "Eco-Cafe 'Green Cup'",
    descriptionEn:
      'A cafe using compostable cups, locally sourced ingredients, and renewable energy. The menu includes vegan and vegetarian options. A cosy place to discuss environmental topics.',
    vocabulary: ['compostable', 'carbon-neutral', 'plant-based', 'locavore'],
    addressEn: 'Kazakhstan Street 23',
    openHours: '08:00–22:00',
    image: 'https://fb.ru/media/i/2/6/8/1/0/0/8/i/2681008.jpg',
  },
];

export default locations;