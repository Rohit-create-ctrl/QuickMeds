var QUICKMEDS_STORES = {
  medicare: {
    id: "medicare",
    name: "MediCare Medical Store",
    location: "Nanded Main Road",
    address: "Nanded Main Road, Nanded, Maharashtra",
    phone: "",
    image: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=700&q=80",
    description: "Sample medical store listing on Nanded Main Road.",
    detailUrl: "store-details.html?id=medicare"
  },
  apollo: {
    id: "apollo",
    name: "Apollo Medicals",
    location: "Shivaji Nagar",
    address: "Shivaji Nagar, Nanded, Maharashtra",
    phone: "",
    image: "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=700&q=80",
    description: "Sample medical store listing in Shivaji Nagar, Nanded.",
    detailUrl: "store-details.html?id=apollo"
  },
  lifeline: {
    id: "lifeline",
    name: "LifeLine Medical Store",
    location: "CIDCO",
    address: "CIDCO, Nanded, Maharashtra",
    phone: "",
    image: "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=700&q=80",
    description: "Sample medical store listing in CIDCO, Nanded.",
    detailUrl: "store-details.html?id=lifeline"
  },
  healthplus: {
    id: "healthplus",
    name: "HealthPlus Medicals",
    location: "Vazirabad",
    address: "Vazirabad, Nanded, Maharashtra",
    phone: "",
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=700&q=80",
    description: "Sample medical store listing in Vazirabad, Nanded.",
    detailUrl: "store-details.html?id=healthplus"
  },
  dolly: {
    id: "dolly",
    name: "Dolly Medical Store",
    location: "MG Road",
    address: "MG Road, Near Bus Stand, Nanded",
    phone: "+91 98230 11223",
    image: "https://media.istockphoto.com/id/1135284188/photo/if-you-need-its-here.jpg?s=612x612&w=0&k=20&c=2yfZHUqTEGW4-5r4Sc4pzWKx0DtubpdbTkX3h_w1AJg=",
    description: "Sample medical store listing near Bus Stand on MG Road, Nanded.",
    detailUrl: "dolly.html"
  },
  maharaja: {
    id: "maharaja",
    name: "Maharaja Medical Store",
    location: "Vazirabad",
    address: "Vazirabad Main Road, Nanded",
    phone: "+91 98230 44556",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8GvWonmm4E7QM9pUggB1F6iLh9FwIFo8tot7yoDiTHQ&s=10",
    description: "Sample medical store listing on Vazirabad Main Road, Nanded.",
    detailUrl: "maharaja.html"
  }
};

var QUICKMEDS_MEDICINES = [
  {
    id: "paracetamol-500",
    name: "Paracetamol",
    strength: "500mg",
    category: "Pain Relief",
    unit: "strips",
    description: "Standard 500mg tablet strip commonly stocked at local pharmacies.",
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80",
    lastUpdated: "Sample Demo Data",
    storeStock: {
      medicare: 48,
      apollo: 20,
      lifeline: 8,
      healthplus: 35,
      dolly: 50
    }
  },
  {
    id: "cetirizine-10",
    name: "Cetirizine",
    strength: "10mg",
    category: "Allergy",
    unit: "strips",
    description: "Standard 10mg tablet strip listed across Nanded medical stores.",
    image: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=500&q=80",
    lastUpdated: "Sample Demo Data",
    storeStock: {
      medicare: 25,
      apollo: 0,
      lifeline: 30,
      healthplus: 12,
      maharaja: 18
    }
  },
  {
    id: "pantoprazole-40",
    name: "Pantoprazole",
    strength: "40mg",
    category: "Digestive Health",
    unit: "strips",
    description: "Standard 40mg tablet strip for digestive care.",
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=500&q=80",
    lastUpdated: "Sample Demo Data",
    storeStock: {
      medicare: 18,
      apollo: 32,
      lifeline: 0,
      healthplus: 20
    }
  },
  {
    id: "azithromycin-500",
    name: "Azithromycin",
    strength: "500mg",
    category: "Antibiotics",
    unit: "strips",
    description: "Prescription 500mg tablet strip.",
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80",
    lastUpdated: "Sample Demo Data",
    storeStock: {
      medicare: 6,
      apollo: 15,
      lifeline: 4,
      healthplus: 0,
      maharaja: 0
    }
  },
  {
    id: "ors-sachets",
    name: "ORS Sachets",
    strength: "21.8g Sachet",
    category: "ORS and Hydration",
    unit: "sachets",
    description: "Oral rehydration salt sachets.",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=500&q=80",
    lastUpdated: "Sample Demo Data",
    storeStock: {
      medicare: 0,
      apollo: 18,
      lifeline: 25,
      healthplus: 5,
      dolly: 60
    }
  },
  {
    id: "dolo-650",
    name: "Dolo 650",
    strength: "650mg",
    category: "General Healthcare",
    unit: "strips",
    description: "Standard 650mg tablet strip.",
    image: "https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&w=500&q=80",
    lastUpdated: "Sample Demo Data",
    storeStock: {
      maharaja: 40
    }
  }
];

function getMedicineStatus(quantity) {
  if (quantity > 10) return "Available";
  if (quantity > 0) return "Limited";
  return "Out of Stock";
}

function getOverallMedicineStatus(medicine) {
  var keys = Object.keys(medicine.storeStock);
  var hasLimited = false;
  for (var i = 0; i < keys.length; i++) {
    var qty = medicine.storeStock[keys[i]];
    if (qty > 10) return "Available";
    if (qty > 0) hasLimited = true;
  }
  return hasLimited ? "Limited" : "Out of Stock";
}

function getListedStoreCount(medicine) {
  var count = 0;
  Object.keys(medicine.storeStock).forEach(function (storeId) {
    if (medicine.storeStock[storeId] > 0) count++;
  });
  return count;
}

function getStatusBadgeClass(status) {
  if (status === "In Stock" || status === "Available") return "bg-success-subtle text-success";
  if (status === "Low Stock" || status === "Limited") return "bg-warning-subtle text-dark";
  return "bg-danger-subtle text-danger";
}

function getFavouritesKey() {
  if (typeof getCurrentUser === "function") {
    var user = getCurrentUser();
    if (user && user.email) {
      return "quickmedsFavourites_" + user.email.toLowerCase();
    }
  }
  return "quickmedsFavourites_guest";
}

function getFavourites() {
  return JSON.parse(localStorage.getItem(getFavouritesKey()) || "[]");
}

function toggleFavourite(medicineId) {
  var favs = getFavourites();
  var idx = favs.indexOf(medicineId);
  if (idx === -1) {
    favs.push(medicineId);
  } else {
    favs.splice(idx, 1);
  }
  localStorage.setItem(getFavouritesKey(), JSON.stringify(favs));
  return idx === -1;
}

function getStoreMedicines(storeId) {
  var list = [];
  QUICKMEDS_MEDICINES.forEach(function (med) {
    if (med.storeStock && med.storeStock.hasOwnProperty(storeId)) {
      list.push({
        medicine: med,
        quantity: med.storeStock[storeId]
      });
    }
  });
  return list;
}
