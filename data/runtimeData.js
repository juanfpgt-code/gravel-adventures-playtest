// Generated from /data JSON files for file:// runtime compatibility.
window.GA_RUNTIME_DATA = {
  "routes": {
    "nodes": {
      "lieja": {
        "label": "Liège",
        "type": "city",
        "role": "Hub",
        "services": {
          "lodging": [
            "camping",
            "hostel",
            "hotel"
          ],
          "market": [
            "buy_water",
            "buy_food",
            "buy_gel"
          ],
          "workshop": [
            "basic_repair",
            "medium_repair",
            "full_repair"
          ]
        },
        "conns": [
          "huy"
        ]
      },
      "huy": {
        "label": "Huy",
        "type": "stop",
        "role": "Market",
        "services": {
          "market": [
            "buy_water",
            "buy_food"
          ]
        },
        "conns": [
          "lieja",
          "namur"
        ]
      },
      "namur": {
        "label": "Namur",
        "type": "stop",
        "role": "Junction",
        "services": {},
        "conns": [
          "huy",
          "vallee_sauvage",
          "anhee",
          "ciney"
        ]
      },
      "vallee_sauvage": {
        "label": "Vallée Sauvage",
        "type": "event",
        "role": "Bivouac",
        "services": {
          "lodging": [
            "camping"
          ]
        },
        "conns": [
          "namur",
          "dinant"
        ]
      },
      "ciney": {
        "label": "Ciney",
        "type": "stop",
        "role": "Workshop",
        "services": {
          "workshop": [
            "basic_repair",
            "buy_tools"
          ]
        },
        "conns": [
          "namur",
          "rochefort"
        ]
      },
      "rochefort": {
        "label": "Rochefort",
        "type": "city",
        "role": "Hub",
        "services": {
          "lodging": [
            "camping",
            "hostel",
            "hotel"
          ],
          "market": [
            "buy_water",
            "buy_food",
            "buy_gel"
          ],
          "workshop": [
            "basic_repair",
            "medium_repair",
            "full_repair"
          ]
        },
        "conns": [
          "ciney",
          "dinant"
        ]
      },
      "dinant": {
        "label": "Dinant",
        "type": "city",
        "role": "Hub",
        "services": {
          "lodging": [
            "camping",
            "hostel",
            "hotel"
          ],
          "market": [
            "buy_water",
            "buy_food",
            "buy_gel"
          ],
          "workshop": [
            "basic_repair",
            "medium_repair",
            "full_repair"
          ]
        },
        "conns": [
          "vallee_sauvage",
          "anhee",
          "rochefort",
          "givet"
        ]
      },
      "givet": {
        "label": "Givet",
        "type": "city",
        "role": "Last Hub",
        "services": {
          "lodging": [
            "camping",
            "hostel",
            "hotel"
          ],
          "market": [
            "buy_water",
            "buy_food",
            "buy_gel"
          ],
          "workshop": [
            "basic_repair",
            "medium_repair",
            "full_repair"
          ]
        },
        "conns": [
          "dinant",
          "revin",
          "bogny"
        ]
      },
      "revin": {
        "label": "Revin",
        "type": "stop",
        "role": "Campsite",
        "services": {
          "lodging": [
            "camping"
          ],
          "market": [
            "buy_water",
            "buy_food"
          ]
        },
        "conns": [
          "givet",
          "charleville"
        ]
      },
      "bogny": {
        "label": "Bogny-sur-Meuse",
        "type": "event",
        "role": "Exposed",
        "services": {},
        "conns": [
          "givet",
          "charleville"
        ]
      },
      "anhee": {
        "label": "Anhée",
        "type": "stop",
        "role": "Waypoint",
        "services": {},
        "conns": [
          "namur",
          "dinant"
        ]
      },
      "charleville": {
        "label": "Charleville-Mézières",
        "type": "city",
        "role": "Finish",
        "services": {
          "lodging": [
            "camping",
            "hostel",
            "hotel"
          ],
          "market": [
            "buy_water",
            "buy_food",
            "buy_gel"
          ],
          "workshop": [
            "basic_repair",
            "medium_repair",
            "full_repair"
          ]
        },
        "conns": [
          "revin",
          "bogny"
        ]
      }
    },
    "routesRaw": [
      {
        "f": "lieja",
        "t": "huy",
        "km": 25,
        "diff": "easy",
        "surf": "road",
        "time": 80,
        "wear": 5,
        "remote": false,
        "desc": "Riverside road — flat, well-paved",
        "sections": [
          {
            "id": "lieja-river-outskirts",
            "name": "Meuse Riverside Rollout",
            "description": "A calm paved exit from Liège along the river, with steady rhythm and easy navigation.",
            "distanceKm": 11,
            "surface": "road",
            "difficulty": "easy",
            "risk": "low",
            "elevation": "flat",
            "weatherExposure": "medium",
            "servicesAvailable": false,
            "possibleEvents": [
              "wind",
              "lost_time"
            ],
            "moodText": "The city noise fades behind the sound of tires on clean tarmac.",
            "speedModifier": 0.98,
            "fatigueModifier": 0.95,
            "hydrationModifier": 0.95,
            "nutritionModifier": 0.95,
            "bikeWearModifier": 0.9,
            "eventRiskModifier": 0.8
          },
          {
            "id": "huy-valley-approach",
            "name": "Huy Valley Approach",
            "description": "Open valley lanes lead toward Huy, still forgiving but more exposed to weather.",
            "distanceKm": 14,
            "surface": "road",
            "difficulty": "easy",
            "risk": "low",
            "elevation": "rolling",
            "weatherExposure": "high",
            "servicesAvailable": true,
            "possibleEvents": [
              "wind",
              "lost_time"
            ],
            "moodText": "The river keeps you company as the road starts to feel like a journey.",
            "speedModifier": 1.04,
            "fatigueModifier": 1.05,
            "hydrationModifier": 1.08,
            "nutritionModifier": 1,
            "bikeWearModifier": 1,
            "eventRiskModifier": 1.1
          }
        ],
        "physical": {
          "distanceKm": 25,
          "elevationGain": 180,
          "surface": {
            "asphalt": 0.92,
            "gravel": 0.08,
            "mud": 0,
            "rock": 0
          },
          "expectedRideTimeHours": 1.45,
          "difficulty": "easy",
          "weatherExposure": "medium",
          "resupplyPoints": 1,
          "waterRisk": "low",
          "bikeStress": "low",
          "remoteLevel": "low",
          "noServicesKm": 14,
          "lastWaterKm": 25,
          "technicalDifficulty": "low",
          "mentalLoad": "low"
        }
      },
      {
        "f": "huy",
        "t": "namur",
        "km": 28,
        "diff": "easy",
        "surf": "road",
        "time": 90,
        "wear": 5,
        "remote": false,
        "desc": "Open valley road — good surface",
        "physical": {
          "distanceKm": 28,
          "elevationGain": 220,
          "surface": {
            "asphalt": 0.88,
            "gravel": 0.12,
            "mud": 0,
            "rock": 0
          },
          "expectedRideTimeHours": 1.6,
          "difficulty": "easy",
          "weatherExposure": "medium",
          "resupplyPoints": 0,
          "waterRisk": "medium",
          "bikeStress": "low",
          "remoteLevel": "low",
          "noServicesKm": 28,
          "lastWaterKm": 0,
          "technicalDifficulty": "low",
          "mentalLoad": "low"
        }
      },
      {
        "f": "namur",
        "t": "vallee_sauvage",
        "km": 18,
        "diff": "hard",
        "surf": "gravel",
        "time": 90,
        "wear": 14,
        "remote": true,
        "desc": "Into the gorge — steep gravel, no services",
        "physical": {
          "distanceKm": 18,
          "elevationGain": 520,
          "surface": {
            "asphalt": 0.12,
            "gravel": 0.58,
            "mud": 0.22,
            "rock": 0.08
          },
          "expectedRideTimeHours": 1.85,
          "difficulty": "hard",
          "weatherExposure": "low",
          "resupplyPoints": 0,
          "waterRisk": "high",
          "bikeStress": "high",
          "remoteLevel": "high",
          "noServicesKm": 18,
          "lastWaterKm": 0,
          "technicalDifficulty": "high",
          "mentalLoad": "high"
        }
      },
      {
        "f": "vallee_sauvage",
        "t": "dinant",
        "km": 14,
        "diff": "hard",
        "surf": "gravel",
        "time": 75,
        "wear": 12,
        "remote": true,
        "desc": "Gorge exit — rough trail, heavy bike wear",
        "physical": {
          "distanceKm": 14,
          "elevationGain": 260,
          "surface": {
            "asphalt": 0.08,
            "gravel": 0.62,
            "mud": 0.2,
            "rock": 0.1
          },
          "expectedRideTimeHours": 1.35,
          "difficulty": "hard",
          "weatherExposure": "low",
          "resupplyPoints": 0,
          "waterRisk": "high",
          "bikeStress": "high",
          "remoteLevel": "high",
          "noServicesKm": 14,
          "lastWaterKm": 0,
          "technicalDifficulty": "high",
          "mentalLoad": "medium"
        }
      },
      {
        "f": "namur",
        "t": "ciney",
        "km": 28,
        "diff": "medium",
        "surf": "mixed",
        "time": 100,
        "wear": 9,
        "remote": false,
        "desc": "Ardennes climb — bike co-op at Ciney",
        "physical": {
          "distanceKm": 28,
          "elevationGain": 620,
          "surface": {
            "asphalt": 0.55,
            "gravel": 0.35,
            "mud": 0.08,
            "rock": 0.02
          },
          "expectedRideTimeHours": 2.15,
          "difficulty": "medium",
          "weatherExposure": "medium",
          "resupplyPoints": 1,
          "waterRisk": "medium",
          "bikeStress": "medium",
          "remoteLevel": "medium",
          "noServicesKm": 18,
          "lastWaterKm": 28,
          "technicalDifficulty": "medium",
          "mentalLoad": "medium"
        }
      },
      {
        "f": "ciney",
        "t": "rochefort",
        "km": 22,
        "diff": "medium",
        "surf": "gravel",
        "time": 95,
        "wear": 11,
        "remote": false,
        "desc": "Ridge traverse — full services at Rochefort",
        "physical": {
          "distanceKm": 22,
          "elevationGain": 390,
          "surface": {
            "asphalt": 0.25,
            "gravel": 0.58,
            "mud": 0.12,
            "rock": 0.05
          },
          "expectedRideTimeHours": 1.85,
          "difficulty": "medium",
          "weatherExposure": "medium",
          "resupplyPoints": 1,
          "waterRisk": "medium",
          "bikeStress": "medium",
          "remoteLevel": "medium",
          "noServicesKm": 16,
          "lastWaterKm": 22,
          "technicalDifficulty": "medium",
          "mentalLoad": "medium"
        }
      },
      {
        "f": "rochefort",
        "t": "dinant",
        "km": 25,
        "diff": "medium",
        "surf": "mixed",
        "time": 95,
        "wear": 9,
        "remote": false,
        "desc": "Ardennes descent — mixed surface to Meuse",
        "physical": {
          "distanceKm": 25,
          "elevationGain": 320,
          "surface": {
            "asphalt": 0.48,
            "gravel": 0.42,
            "mud": 0.07,
            "rock": 0.03
          },
          "expectedRideTimeHours": 1.8,
          "difficulty": "medium",
          "weatherExposure": "medium",
          "resupplyPoints": 1,
          "waterRisk": "medium",
          "bikeStress": "medium",
          "remoteLevel": "medium",
          "noServicesKm": 20,
          "lastWaterKm": 25,
          "technicalDifficulty": "medium",
          "mentalLoad": "low"
        }
      },
      {
        "f": "namur",
        "t": "anhee",
        "km": 15,
        "diff": "easy",
        "surf": "road",
        "time": 50,
        "wear": 4,
        "remote": false,
        "desc": "Meuse riverside — quiet road, no services",
        "physical": {
          "distanceKm": 15,
          "elevationGain": 90,
          "surface": {
            "asphalt": 0.96,
            "gravel": 0.04,
            "mud": 0,
            "rock": 0
          },
          "expectedRideTimeHours": 0.75,
          "difficulty": "easy",
          "weatherExposure": "medium",
          "resupplyPoints": 0,
          "waterRisk": "low",
          "bikeStress": "low",
          "remoteLevel": "low",
          "noServicesKm": 15,
          "lastWaterKm": 0,
          "technicalDifficulty": "low",
          "mentalLoad": "low"
        }
      },
      {
        "f": "anhee",
        "t": "dinant",
        "km": 12,
        "diff": "easy",
        "surf": "road",
        "time": 40,
        "wear": 3,
        "remote": false,
        "desc": "Short flat stretch — road into Dinant",
        "physical": {
          "distanceKm": 12,
          "elevationGain": 60,
          "surface": {
            "asphalt": 0.98,
            "gravel": 0.02,
            "mud": 0,
            "rock": 0
          },
          "expectedRideTimeHours": 0.6,
          "difficulty": "easy",
          "weatherExposure": "medium",
          "resupplyPoints": 1,
          "waterRisk": "low",
          "bikeStress": "low",
          "remoteLevel": "low",
          "noServicesKm": 12,
          "lastWaterKm": 12,
          "technicalDifficulty": "low",
          "mentalLoad": "low"
        }
      },
      {
        "f": "dinant",
        "t": "givet",
        "km": 25,
        "diff": "medium",
        "surf": "road",
        "time": 85,
        "wear": 7,
        "remote": false,
        "desc": "Meuse valley into France — steady climb",
        "physical": {
          "distanceKm": 25,
          "elevationGain": 280,
          "surface": {
            "asphalt": 0.82,
            "gravel": 0.15,
            "mud": 0.03,
            "rock": 0
          },
          "expectedRideTimeHours": 1.65,
          "difficulty": "medium",
          "weatherExposure": "high",
          "resupplyPoints": 1,
          "waterRisk": "medium",
          "bikeStress": "low",
          "remoteLevel": "medium",
          "noServicesKm": 20,
          "lastWaterKm": 25,
          "technicalDifficulty": "low",
          "mentalLoad": "medium"
        }
      },
      {
        "f": "givet",
        "t": "revin",
        "km": 18,
        "diff": "easy",
        "surf": "mixed",
        "time": 65,
        "wear": 6,
        "remote": false,
        "desc": "French valley road — campsite at Revin",
        "physical": {
          "distanceKm": 18,
          "elevationGain": 180,
          "surface": {
            "asphalt": 0.62,
            "gravel": 0.32,
            "mud": 0.06,
            "rock": 0
          },
          "expectedRideTimeHours": 1.25,
          "difficulty": "easy",
          "weatherExposure": "medium",
          "resupplyPoints": 1,
          "waterRisk": "low",
          "bikeStress": "low",
          "remoteLevel": "low",
          "noServicesKm": 15,
          "lastWaterKm": 18,
          "technicalDifficulty": "low",
          "mentalLoad": "low"
        }
      },
      {
        "f": "revin",
        "t": "charleville",
        "km": 20,
        "diff": "medium",
        "surf": "road",
        "time": 70,
        "wear": 7,
        "remote": false,
        "desc": "Final stage — steady climb to Charleville",
        "physical": {
          "distanceKm": 20,
          "elevationGain": 360,
          "surface": {
            "asphalt": 0.86,
            "gravel": 0.12,
            "mud": 0.02,
            "rock": 0
          },
          "expectedRideTimeHours": 1.45,
          "difficulty": "medium",
          "weatherExposure": "medium",
          "resupplyPoints": 1,
          "waterRisk": "medium",
          "bikeStress": "low",
          "remoteLevel": "medium",
          "noServicesKm": 20,
          "lastWaterKm": 20,
          "technicalDifficulty": "low",
          "mentalLoad": "medium"
        }
      },
      {
        "f": "givet",
        "t": "bogny",
        "km": 20,
        "diff": "hard",
        "surf": "gravel",
        "time": 95,
        "wear": 13,
        "remote": true,
        "desc": "Exposed plateau — no services at Bogny",
        "physical": {
          "distanceKm": 20,
          "elevationGain": 480,
          "surface": {
            "asphalt": 0.12,
            "gravel": 0.56,
            "mud": 0.18,
            "rock": 0.14
          },
          "expectedRideTimeHours": 2.05,
          "difficulty": "hard",
          "weatherExposure": "high",
          "resupplyPoints": 0,
          "waterRisk": "high",
          "bikeStress": "high",
          "remoteLevel": "high",
          "noServicesKm": 20,
          "lastWaterKm": 0,
          "technicalDifficulty": "high",
          "mentalLoad": "high"
        }
      },
      {
        "f": "bogny",
        "t": "charleville",
        "km": 16,
        "diff": "hard",
        "surf": "gravel",
        "time": 80,
        "wear": 12,
        "remote": true,
        "desc": "Brutal final push — no recovery options",
        "physical": {
          "distanceKm": 16,
          "elevationGain": 380,
          "surface": {
            "asphalt": 0.1,
            "gravel": 0.55,
            "mud": 0.2,
            "rock": 0.15
          },
          "expectedRideTimeHours": 1.7,
          "difficulty": "hard",
          "weatherExposure": "high",
          "resupplyPoints": 0,
          "waterRisk": "high",
          "bikeStress": "high",
          "remoteLevel": "high",
          "noServicesKm": 16,
          "lastWaterKm": 0,
          "technicalDifficulty": "high",
          "mentalLoad": "high"
        }
      }
    ],
    "routeSpine": [
      "lieja",
      "huy",
      "namur",
      "dinant",
      "givet",
      "charleville"
    ],
    "diffMeta": {
      "easy": {
        "label": "Easy",
        "col": "#4ade80"
      },
      "medium": {
        "label": "Medium",
        "col": "#facc15"
      },
      "hard": {
        "label": "Hard",
        "col": "#f87171"
      }
    },
    "surfMeta": {
      "road": {
        "label": "Road",
        "col": "#60a5fa"
      },
      "mixed": {
        "label": "Mixed",
        "col": "#c084fc"
      },
      "gravel": {
        "label": "Gravel",
        "col": "#e8a340"
      }
    }
  },
  "services": {
    "actions": {
      "drink_water":         { "label": "Drink Water",  "cat": "quick", "inv": { "water": 1 },        "fx": { "hydration": 30 },                  "gain": {}, "money": 0, "time": 1, "cap": 100 },
      "eat_food":            { "label": "Eat Food",     "cat": "quick", "inv": { "food": 1 },         "fx": { "nutrition": 25 },                  "gain": {}, "money": 0, "time": 1, "cap": 100 },
      "consume_gel":         { "label": "Consume Gel",  "cat": "quick", "inv": { "gel": 1 },          "fx": { "energy": 20, "hydration": -8 },     "gain": {}, "money": 0, "time": 1, "cap": 100 },
      "consume_electrolytes":{ "label": "Electrolytes", "cat": "quick", "inv": { "electrolytes": 1 }, "fx": { "hydration": 18, "morale": 1 },      "gain": {}, "money": 0, "time": 1, "cap": 100 },
      "use_tools":           { "label": "Use Tools",    "cat": "quick", "inv": { "tools": 1 },        "fx": { "bike_condition": 20 },              "gain": {}, "money": 0, "time": 1, "cap": 45  },
      "quick_rest":          { "label": "Quick Rest",   "cat": "quick", "inv": {},                    "fx": { "energy": 8, "hydration": -4, "nutrition": -2 }, "gain": {}, "money": 0, "time": 2, "cap": 100 }
    },
    "packItems": [
      { "key": "water",         "label": "Bidon",        "action": "drink_water",         "icon": "💧" },
      { "key": "food",          "label": "Energy bar",   "action": "eat_food",            "icon": "🍎" },
      { "key": "gel",           "label": "Gel",          "action": "consume_gel",         "icon": "⚡" },
      { "key": "electrolytes",  "label": "Electrolytes", "action": "consume_electrolytes","icon": "✚" },
      { "key": "tools",         "label": "Hex keys",     "action": "use_tools",           "icon": "🔧" },
      { "key": "snack",         "label": "Crisps",       "action": "eat_food",            "icon": "🍪" },
      { "key": "dry_fruits",    "label": "Mixed nuts",   "action": "eat_food",            "icon": "🥜" },
      { "key": "prepared_meal", "label": "Pasta tray",   "action": "eat_food",            "icon": "🍽" },
      { "key": "supply_pack",   "label": "Day kit",      "action": null,                  "icon": "📦" },
      { "key": "medical_kit",   "label": "First aid",    "action": null,                  "icon": "🩹" }
    ]
  },
  "events": {
    "weatherMeta": {
      "clear": {
        "label": "Clear",
        "icon": "☀",
        "col": "#94a3b8",
        "hint": null
      },
      "rain": {
        "label": "Rain",
        "icon": "🌧",
        "col": "#60a5fa",
        "hint": "+20% time & energy · +30% wear"
      },
      "wind": {
        "label": "Wind",
        "icon": "💨",
        "col": "#a8b8cc",
        "hint": "+25% energy · +15% time"
      },
      "heat": {
        "label": "Heat",
        "icon": "🌡",
        "col": "#fb923c",
        "hint": "+50% hydration loss · +15% time"
      }
    },
    "randomEvents": [
      {
        "id": "rough_road",
        "label": "Rough road section",
        "fx": {
          "bike_condition": -10
        },
        "inv": {}
      },
      {
        "id": "heat_wave",
        "label": "Heat wave hit hard",
        "fx": {
          "hydration": -10
        },
        "inv": {}
      },
      {
        "id": "helpful_local",
        "label": "Helpful local gave you cash",
        "fx": {},
        "inv": {
          "money": 5
        }
      },
      {
        "id": "found_water",
        "label": "Roadside spring — refilled",
        "fx": {},
        "inv": {
          "water": 1
        }
      },
      {
        "id": "found_food",
        "label": "Farmhouse stop — got food",
        "fx": {},
        "inv": {
          "food": 1
        }
      },
      null,
      null,
      null
    ]
  },
  "world": {
    "locations": {
      "locations": [
        {
          "id": "lieja",
          "name": "Liège",
          "type": "major_city_hub",
          "atmosphere": "Busy, energetic, expedition start",
          "remoteness": "low",
          "mainRole": "Start Hub",
          "latitude": 50.6326,
          "longitude": 5.5797,
          "region": "Wallonie",
          "country": "Belgium",
          "altitudeM": 70,
          "placeType": "Hub",
          "mapPosition": { "x": 46, "y": 195 },
          "screenPosition": { "x": 0.22, "y": 0.16 },
          "services": [
            "supermarket",
            "workshop",
            "cafe",
            "lodging",
            "pharmacy",
            "gas_station",
            "bakery"
          ],
          "specialServices": [],
          "serviceAvailability": {
            "supermarket": "full",
            "workshop": "excellent",
            "cafe": "many",
            "lodging": "premium",
            "pharmacy": "24h_nearby",
            "gas_station": "yes",
            "bakery": "many"
          },
          "notes": "Full preparation options before leaving."
        },
        {
          "id": "huy",
          "name": "Huy",
          "type": "riverside_town",
          "atmosphere": "Calm, human, transitional",
          "remoteness": "medium",
          "mainRole": "Early Stop",
          "latitude": 50.5189,
          "longitude": 5.2328,
          "region": "Wallonie",
          "country": "Belgium",
          "altitudeM": 75,
          "placeType": "Market",
          "mapPosition": { "x": 148, "y": 180 },
          "screenPosition": { "x": 0.09, "y": 0.24 },
          "services": [
            "supermarket",
            "cafe",
            "bakery",
            "lodging",
            "pharmacy"
          ],
          "specialServices": [],
          "serviceAvailability": {
            "supermarket": "limited",
            "cafe": "yes",
            "bakery": "yes",
            "lodging": "limited",
            "pharmacy": "small"
          },
          "notes": "Good early resupply, but workshop support is not reliable."
        },
        {
          "id": "namur",
          "name": "Namur",
          "type": "strategic_junction_town",
          "atmosphere": "Urban transition",
          "remoteness": "medium",
          "mainRole": "Decision Point",
          "latitude": 50.4674,
          "longitude": 4.8720,
          "region": "Wallonie",
          "country": "Belgium",
          "altitudeM": 88,
          "placeType": "Junction",
          "mapPosition": { "x": 258, "y": 175 },
          "screenPosition": { "x": 0.045, "y": 0.33 },
          "services": [
            "supermarket",
            "workshop",
            "cafe",
            "lodging",
            "pharmacy",
            "gas_station",
            "bakery"
          ],
          "specialServices": [],
          "serviceAvailability": {
            "supermarket": "full",
            "workshop": "limited",
            "cafe": "yes",
            "lodging": "yes",
            "pharmacy": "yes",
            "gas_station": "yes",
            "bakery": "yes"
          },
          "notes": "Strategic stop before the route starts feeling isolated."
        },
        {
          "id": "vallee_sauvage",
          "name": "Vallée Sauvage",
          "type": "remote_bivouac",
          "atmosphere": "Isolated, exposed, quiet",
          "remoteness": "very_high",
          "mainRole": "Remote Rest",
          "latitude": 50.3077,
          "longitude": 5.0018,
          "region": "Wallonie",
          "country": "Belgium",
          "altitudeM": 235,
          "placeType": "Bivouac",
          "mapPosition": { "x": 292, "y": 325 },
          "screenPosition": { "x": 0.13, "y": 0.43 },
          "services": [
            "lodging",
            "shelter"
          ],
          "specialServices": [
            "shelter"
          ],
          "serviceAvailability": {
            "lodging": "basic",
            "shelter": "yes"
          },
          "serviceHours": {
            "shelter": {
              "open": "00:00",
              "close": "23:59"
            }
          },
          "notes": "Basic shelter and water only; plan resources before arriving."
        },
        {
          "id": "ciney",
          "name": "Ciney",
          "type": "workshop_town",
          "atmosphere": "Practical, rider-focused",
          "remoteness": "medium",
          "mainRole": "Bike Maintenance",
          "latitude": 50.2969,
          "longitude": 5.1003,
          "region": "Wallonie",
          "country": "Belgium",
          "altitudeM": 267,
          "placeType": "Workshop",
          "mapPosition": { "x": 378, "y": 100 },
          "screenPosition": { "x": 0.20, "y": 0.42 },
          "services": [
            "workshop",
            "supermarket",
            "cafe",
            "lodging",
            "pharmacy",
            "bakery"
          ],
          "specialServices": [],
          "serviceAvailability": {
            "workshop": "good",
            "supermarket": "yes",
            "cafe": "yes",
            "lodging": "limited",
            "pharmacy": "small",
            "bakery": "yes"
          },
          "notes": "Useful maintenance stop after rougher riding."
        },
        {
          "id": "rochefort",
          "name": "Rochefort",
          "type": "outdoor_town_hub",
          "atmosphere": "Warm, outdoorsy",
          "remoteness": "medium",
          "mainRole": "Recovery Hub",
          "latitude": 50.1592,
          "longitude": 5.2215,
          "region": "Wallonie",
          "country": "Belgium",
          "altitudeM": 185,
          "placeType": "Hub",
          "mapPosition": { "x": 468, "y": 88 },
          "screenPosition": { "x": 0.24, "y": 0.53 },
          "services": [
            "supermarket",
            "workshop",
            "cafe",
            "lodging",
            "pharmacy",
            "bakery",
            "camping"
          ],
          "specialServices": [
            "camping"
          ],
          "serviceAvailability": {
            "supermarket": "yes",
            "workshop": "good",
            "cafe": "yes",
            "lodging": "good",
            "pharmacy": "yes",
            "bakery": "yes",
            "camping": "yes"
          },
          "notes": "Balanced recovery stop with outdoor options."
        },
        {
          "id": "dinant",
          "name": "Dinant",
          "type": "riverside_city_hub",
          "atmosphere": "Beautiful, emotional, relaxed",
          "remoteness": "low",
          "mainRole": "Rest & Recovery",
          "latitude": 50.2609,
          "longitude": 4.9122,
          "region": "Wallonie",
          "country": "Belgium",
          "altitudeM": 105,
          "placeType": "Hub",
          "mapPosition": { "x": 432, "y": 298 },
          "screenPosition": { "x": 0.075, "y": 0.50 },
          "services": [
            "supermarket",
            "workshop",
            "cafe",
            "lodging",
            "pharmacy",
            "gas_station",
            "bakery"
          ],
          "specialServices": [],
          "serviceAvailability": {
            "supermarket": "full",
            "workshop": "good",
            "cafe": "excellent",
            "lodging": "premium",
            "pharmacy": "yes",
            "gas_station": "yes",
            "bakery": "many"
          },
          "notes": "Strong food and lodging before the border transition."
        },
        {
          "id": "givet",
          "name": "Givet",
          "type": "border_transition_hub",
          "atmosphere": "Strategic, transitional",
          "remoteness": "medium",
          "mainRole": "Last Major Hub",
          "latitude": 50.1370,
          "longitude": 4.8250,
          "region": "Grand Est",
          "country": "France",
          "altitudeM": 103,
          "placeType": "Last Hub",
          "mapPosition": { "x": 548, "y": 270 },
          "screenPosition": { "x": 0.045, "y": 0.59 },
          "services": [
            "supermarket",
            "workshop",
            "cafe",
            "lodging",
            "pharmacy",
            "gas_station",
            "bakery"
          ],
          "specialServices": [
            "gas_station"
          ],
          "serviceAvailability": {
            "supermarket": "full",
            "workshop": "good",
            "cafe": "yes",
            "lodging": "yes",
            "pharmacy": "yes",
            "gas_station": "24h",
            "bakery": "limited"
          },
          "notes": "Last reliable place to prepare before forest isolation."
        },
        {
          "id": "revin",
          "name": "Revin",
          "type": "forest_campsite_stop",
          "atmosphere": "Quiet, tired, outdoor",
          "remoteness": "high",
          "mainRole": "Night Recovery",
          "latitude": 49.9404,
          "longitude": 4.6350,
          "region": "Grand Est",
          "country": "France",
          "altitudeM": 135,
          "placeType": "Campsite",
          "mapPosition": { "x": 628, "y": 312 },
          "screenPosition": { "x": 0.035, "y": 0.72 },
          "services": [
            "supermarket",
            "cafe",
            "lodging",
            "camping",
            "shelter"
          ],
          "specialServices": [
            "camping",
            "shelter"
          ],
          "serviceAvailability": {
            "supermarket": "very_limited",
            "cafe": "basic",
            "lodging": "camping",
            "camping": "yes",
            "shelter": "yes"
          },
          "serviceHours": {
            "shelter": {
              "open": "00:00",
              "close": "23:59"
            }
          },
          "notes": "Very limited resupply; camping and simple recovery matter most."
        },
        {
          "id": "bogny",
          "name": "Bogny-sur-Meuse",
          "type": "exposed_sector",
          "atmosphere": "Harsh, windy, exposed",
          "remoteness": "very_high",
          "mainRole": "Simulation Sector",
          "latitude": 49.8470,
          "longitude": 4.7620,
          "region": "Grand Est",
          "country": "France",
          "altitudeM": 150,
          "placeType": "Sector",
          "mapPosition": { "x": 630, "y": 182 },
          "screenPosition": { "x": 0.08, "y": 0.78 },
          "services": [
            "shelter"
          ],
          "specialServices": [
            "shelter"
          ],
          "serviceAvailability": {
            "shelter": "temporary"
          },
          "serviceHours": {
            "shelter": {
              "open": "00:00",
              "close": "23:59"
            }
          },
          "notes": "No stable services; treat it as an exposed sector."
        },
        {
          "id": "anhee",
          "name": "Anhée",
          "type": "rural_waypoint",
          "atmosphere": "Simple, calm",
          "remoteness": "high",
          "mainRole": "Quick Stop",
          "latitude": 50.3107,
          "longitude": 4.8780,
          "region": "Wallonie",
          "country": "Belgium",
          "altitudeM": 95,
          "placeType": "Waypoint",
          "mapPosition": { "x": 315, "y": 245 },
          "screenPosition": { "x": 0.065, "y": 0.44 },
          "services": [
            "supermarket",
            "cafe",
            "bakery"
          ],
          "specialServices": [],
          "serviceAvailability": {
            "supermarket": "mini",
            "cafe": "small",
            "bakery": "limited"
          },
          "notes": "Minimal quick-stop supplies and a simple cafe."
        },
        {
          "id": "charleville",
          "name": "Charleville-Mézières",
          "type": "finish_city",
          "atmosphere": "Celebratory, safe",
          "remoteness": "low",
          "mainRole": "Finish Hub",
          "latitude": 49.7621,
          "longitude": 4.7261,
          "region": "Grand Est",
          "country": "France",
          "altitudeM": 148,
          "placeType": "Finish",
          "mapPosition": { "x": 682, "y": 270 },
          "screenPosition": { "x": 0.06, "y": 0.86 },
          "services": [
            "supermarket",
            "workshop",
            "cafe",
            "lodging",
            "pharmacy",
            "gas_station",
            "bakery"
          ],
          "specialServices": [],
          "serviceAvailability": {
            "supermarket": "full",
            "workshop": "excellent",
            "cafe": "many",
            "lodging": "premium",
            "pharmacy": "yes",
            "gas_station": "yes",
            "bakery": "many"
          },
          "notes": "Finish city with complete recovery options."
        }
      ]
    },
    "services": {
      "services": [
        {
          "id": "supermarket",
          "label": "Supermarket",
          "icon": "🛒",
          "iconName": "shopping-bag",
          "purpose": "Supplies and logistics",
          "defaultOpen": "08:00",
          "defaultClose": "21:00",
          "nightAvailability": false,
          "description": "Stock up before the next stretch.",
          "optionIds": [
            "water",
            "snack",
            "dry_fruits",
            "energy_gel",
            "electrolytes",
            "prepared_meal",
            "supply_pack",
            "medical_kit",
            "tools"
          ]
        },
        {
          "id": "workshop",
          "label": "Workshop",
          "icon": "🔧",
          "iconName": "wrench",
          "purpose": "Bike maintenance",
          "defaultOpen": "09:00",
          "defaultClose": "18:00",
          "nightAvailability": false,
          "description": "Sort out mechanical issues before they grow.",
          "optionIds": [
            "quick_check",
            "basic_adjustment",
            "full_repair",
            "chain_lube",
            "tire_replacement"
          ]
        },
        {
          "id": "cafe",
          "label": "Cafe",
          "icon": "☕",
          "iconName": "coffee",
          "purpose": "Warm food and morale",
          "defaultOpen": "07:00",
          "defaultClose": "22:00",
          "nightAvailability": false,
          "description": "Warm up, eat, and reset your head.",
          "optionIds": [
            "quick_coffee",
            "breakfast",
            "hot_meal",
            "long_break"
          ]
        },
        {
          "id": "lodging",
          "label": "Lodging",
          "icon": "🛏",
          "iconName": "bed",
          "purpose": "Rest and recovery",
          "defaultOpen": "14:00",
          "defaultClose": "23:00",
          "nightAvailability": true,
          "description": "Recover properly when the ride has taken its share.",
          "optionIds": [
            "short_rest",
            "few_hours_sleep",
            "full_night",
            "good_room"
          ]
        },
        {
          "id": "pharmacy",
          "label": "Pharmacy",
          "icon": "✚",
          "iconName": "cross",
          "purpose": "Health and prevention",
          "defaultOpen": "09:00",
          "defaultClose": "20:00",
          "nightAvailability": false,
          "description": "Prevent small body problems from becoming ride-ending ones.",
          "optionIds": [
            "basic_care",
            "pain_relief",
            "anti_chafing",
            "emergency_kit"
          ]
        },
        {
          "id": "gas_station",
          "label": "Gas station",
          "icon": "⛽",
          "iconName": "fuel",
          "purpose": "Night survival supplies",
          "defaultOpen": "00:00",
          "defaultClose": "23:59",
          "nightAvailability": true,
          "description": "Basic emergency supplies when everything else is dark.",
          "optionIds": [
            "water",
            "snack",
            "energy_gel",
            "electrolytes"
          ]
        },
        {
          "id": "bakery",
          "label": "Bakery",
          "icon": "🥐",
          "iconName": "croissant",
          "purpose": "Morning nutrition",
          "defaultOpen": "06:00",
          "defaultClose": "14:00",
          "nightAvailability": false,
          "description": "Simple morning food that travels well.",
          "optionIds": [
            "snack",
            "breakfast"
          ]
        },
        {
          "id": "camping",
          "label": "Camping",
          "icon": "⛺",
          "iconName": "tent",
          "purpose": "Outdoor overnight stay",
          "defaultOpen": "08:00",
          "defaultClose": "20:00",
          "nightAvailability": true,
          "description": "Basic outdoor recovery with limited comfort.",
          "optionIds": [
            "short_rest",
            "few_hours_sleep",
            "full_night"
          ]
        },
        {
          "id": "shelter",
          "label": "Shelter",
          "icon": "⌂",
          "iconName": "house",
          "purpose": "Protection from weather",
          "defaultOpen": "00:00",
          "defaultClose": "23:59",
          "nightAvailability": true,
          "description": "A dry place to stop, think, and recover a little.",
          "optionIds": [
            "short_rest",
            "basic_care"
          ]
        }
      ]
    },
    "serviceOptions": {
      "options": {
        "water": {
          "id": "water",
          "serviceId": "supermarket",
          "label": "Bidon",
          "description": "500 ml, mineral.",
          "timeMinutes": 8,
          "cost": 1.20,
          "effects": { "inventory": { "water": 1 } },
          "availability": "all",
          "logMessage": "One bottle goes into the pack."
        },
        "snack": {
          "id": "snack",
          "serviceId": "supermarket",
          "label": "Crisps",
          "description": "Small ride snack.",
          "timeMinutes": 8,
          "cost": 1.50,
          "effects": { "inventory": { "snack": 1 } },
          "availability": "all",
          "logMessage": "A snack goes into the pack."
        },
        "dry_fruits": {
          "id": "dry_fruits",
          "serviceId": "supermarket",
          "label": "Mixed nuts",
          "description": "Nuts and dried fruit.",
          "timeMinutes": 8,
          "cost": 2.00,
          "effects": { "inventory": { "dry_fruits": 1 } },
          "availability": "all",
          "logMessage": "Dry fruits go into the pack."
        },
        "prepared_meal": {
          "id": "prepared_meal",
          "serviceId": "supermarket",
          "label": "Pasta tray",
          "description": "Take-away meal.",
          "timeMinutes": 15,
          "cost": 5.50,
          "effects": { "inventory": { "prepared_meal": 1 } },
          "availability": "all",
          "requiredQuality": ["yes", "full", "many", "premium", "excellent", "good"],
          "logMessage": "A prepared meal goes into the pack."
        },
        "supply_pack": {
          "id": "supply_pack",
          "serviceId": "supermarket",
          "label": "Day kit",
          "description": "Water, snack and gel bundled together.",
          "timeMinutes": 12,
          "cost": 5.00,
          "effects": { "inventory": { "supply_pack": 1 } },
          "availability": "all",
          "requiredQuality": ["full", "many", "premium", "excellent", "good"],
          "logMessage": "A supply pack goes into the pack."
        },
        "medical_kit": {
          "id": "medical_kit",
          "serviceId": "supermarket",
          "label": "First aid",
          "description": "Basic medical supplies.",
          "timeMinutes": 10,
          "cost": 6.50,
          "effects": { "inventory": { "medical_kit": 1 } },
          "availability": "all",
          "logMessage": "A first-aid kit goes into the pack."
        },
        "tools": {
          "id": "tools",
          "serviceId": "supermarket",
          "label": "Hex keys",
          "description": "Basic roadside tool.",
          "timeMinutes": 8,
          "cost": 9.00,
          "effects": { "inventory": { "tools": 1 } },
          "availability": "all",
          "logMessage": "A multitool goes into the pack."
        },
        "quick_check": {
          "id": "quick_check",
          "serviceId": "workshop",
          "label": "Quick check",
          "description": "A fast look over brakes, bolts, and drivetrain.",
          "timeMinutes": 30,
          "cost": 5,
          "effects": {
            "bikeCondition": 8,
            "morale": 1
          },
          "availability": "all",
          "logMessage": "Nothing dramatic, just a bike that feels tighter."
        },
        "basic_adjustment": {
          "id": "basic_adjustment",
          "serviceId": "workshop",
          "label": "Basic adjustment",
          "description": "Tension, brakes, and small fixes before the next sector.",
          "timeMinutes": 60,
          "cost": 14,
          "effects": {
            "bikeCondition": 22,
            "energy": -1,
            "morale": 1
          },
          "availability": "all",
          "requiredQuality": [
            "limited",
            "yes",
            "good",
            "excellent",
            "full"
          ],
          "logMessage": "The bike rolls cleaner and sounds less tired."
        },
        "full_repair": {
          "id": "full_repair",
          "serviceId": "workshop",
          "label": "Full repair",
          "description": "Major attention for a bike that has taken a beating.",
          "timeMinutes": 90,
          "cost": 50,
          "effects": {
            "bikeCondition": 60,
            "energy": -3,
            "morale": 3
          },
          "availability": "all",
          "requiredQuality": [
            "good",
            "excellent",
            "full"
          ],
          "logMessage": "Expensive, slow, and worth it. The bike feels trustworthy again."
        },
        "chain_lube": {
          "id": "chain_lube",
          "serviceId": "workshop",
          "label": "Chain lube",
          "description": "Quiet the drivetrain and reduce wear.",
          "timeMinutes": 10,
          "cost": 4,
          "effects": {
            "bikeCondition": 6
          },
          "availability": "all",
          "logMessage": "The chain runs quieter under load."
        },
        "tire_replacement": {
          "id": "tire_replacement",
          "serviceId": "workshop",
          "label": "Tire replacement",
          "description": "Replace a worn or risky tire before rough ground.",
          "timeMinutes": 60,
          "cost": 32,
          "effects": {
            "bikeCondition": 30,
            "energy": -2,
            "morale": 2
          },
          "availability": "all",
          "requiredQuality": [
            "good",
            "excellent",
            "full"
          ],
          "logMessage": "Fresh rubber makes the rough sections feel less like a gamble."
        },
        "quick_coffee": {
          "id": "quick_coffee",
          "serviceId": "cafe",
          "label": "Quick coffee",
          "description": "A short warm pause without losing the day.",
          "timeMinutes": 15,
          "cost": 3,
          "effects": {
            "energy": 5,
            "morale": 4
          },
          "availability": "all",
          "logMessage": "A small reset. The road feels less heavy."
        },
        "breakfast": {
          "id": "breakfast",
          "serviceId": "cafe",
          "label": "Breakfast",
          "description": "Simple food for a better morning rhythm.",
          "timeMinutes": 35,
          "cost": 9,
          "effects": {
            "nutrition": 22,
            "energy": 6,
            "morale": 3
          },
          "availability": "morning",
          "logMessage": "Breakfast lands well. The first kilometers should come easier."
        },
        "hot_meal": {
          "id": "hot_meal",
          "serviceId": "cafe",
          "label": "Hot meal",
          "description": "Warm food and a proper seated break.",
          "timeMinutes": 45,
          "cost": 15,
          "effects": {
            "nutrition": 32,
            "morale": 6,
            "energy": 4
          },
          "availability": "all",
          "logMessage": "You feel warmer and more focused."
        },
        "long_break": {
          "id": "long_break",
          "serviceId": "cafe",
          "label": "Long break",
          "description": "Sit down, dry out, and stop rushing for a while.",
          "timeMinutes": 60,
          "cost": 12,
          "effects": {
            "energy": 12,
            "fatigue": -1.5,
            "morale": 8,
            "nutrition": 10
          },
          "availability": "all",
          "logMessage": "The day slows down enough for you to come back to yourself."
        },
        "short_rest": {
          "id": "short_rest",
          "serviceId": "lodging",
          "label": "Short rest",
          "description": "A quiet hour off the bike.",
          "timeMinutes": 35,
          "cost": 8,
          "effects": {
            "energy": 16,
            "fatigue": -2,
            "morale": 4
          },
          "availability": "all",
          "logMessage": "A short rest takes the edge off."
        },
        "few_hours_sleep": {
          "id": "few_hours_sleep",
          "serviceId": "lodging",
          "label": "Few hours sleep",
          "description": "Enough sleep to keep moving, not enough to fully reset.",
          "timeMinutes": 240,
          "cost": 18,
          "effects": {
            "energy": 36,
            "fatigue": -5,
            "morale": 6,
            "hydration": -2,
            "nutrition": -2
          },
          "availability": "all",
          "logMessage": "You wake up groggy, but the body is back online."
        },
        "full_night": {
          "id": "full_night",
          "serviceId": "lodging",
          "label": "Full night",
          "description": "A real sleep block before another demanding day.",
          "timeMinutes": 480,
          "cost": 40,
          "effects": {
            "energy": 70,
            "fatigue": -12,
            "morale": 10,
            "hydration": -3,
            "nutrition": -3
          },
          "availability": "all",
          "logMessage": "A full night changes the shape of the next stage."
        },
        "good_room": {
          "id": "good_room",
          "serviceId": "lodging",
          "label": "Good room",
          "description": "Comfort, quiet, and the best recovery available here.",
          "timeMinutes": 540,
          "cost": 70,
          "effects": {
            "energy": 85,
            "fatigue": -15,
            "morale": 14,
            "hydration": 4,
            "nutrition": 6
          },
          "availability": "all",
          "requiredQuality": [
            "premium",
            "excellent"
          ],
          "logMessage": "Good sleep, clean kit, quieter thoughts."
        },
        "basic_care": {
          "id": "basic_care",
          "serviceId": "pharmacy",
          "label": "Basic care",
          "description": "Clean up small problems before they grow.",
          "timeMinutes": 10,
          "cost": 5,
          "effects": {
            "morale": 2,
            "fatigue": -0.5
          },
          "availability": "all",
          "logMessage": "Small care now saves worry later."
        },
        "pain_relief": {
          "id": "pain_relief",
          "serviceId": "pharmacy",
          "label": "Pain relief",
          "description": "Support for aches, not a magic cure.",
          "timeMinutes": 5,
          "cost": 6,
          "effects": {
            "morale": 3,
            "fatigue": -1
          },
          "availability": "all",
          "logMessage": "The ache is still there, just less in charge."
        },
        "anti_chafing": {
          "id": "anti_chafing",
          "serviceId": "pharmacy",
          "label": "Anti-chafing",
          "description": "Prevent a small irritation from ruining the day.",
          "timeMinutes": 5,
          "cost": 7,
          "effects": {
            "morale": 3
          },
          "availability": "all",
          "logMessage": "A practical fix. The next hours look less annoying."
        },
        "electrolytes": {
          "id": "electrolytes",
          "serviceId": "supermarket",
          "label": "Electrolytes",
          "description": "Pack hydration salts for heat or long exposed riding.",
          "timeMinutes": 5,
          "cost": 2.80,
          "effects": { "inventory": { "electrolytes": 1 } },
          "availability": "all",
          "logMessage": "Electrolytes go into the pack for later."
        },
        "emergency_kit": {
          "id": "emergency_kit",
          "serviceId": "pharmacy",
          "label": "Emergency kit",
          "description": "Pack a small reserve for the moments you hope do not happen.",
          "timeMinutes": 10,
          "cost": 16,
          "effects": {
            "inventory": {
              "tools": 1
            }
          },
          "availability": "all",
          "requiredQuality": [
            "yes",
            "small",
            "24h_nearby",
            "full",
            "many",
            "premium",
            "excellent",
            "good"
          ],
          "logMessage": "An emergency kit goes into the pack."
        },
        "energy_gel": {
          "id": "energy_gel",
          "serviceId": "supermarket",
          "label": "Energy gel",
          "description": "A quick glucose hit for the next hard stretch.",
          "timeMinutes": 8,
          "cost": 2.20,
          "effects": { "inventory": { "gel": 1 } },
          "availability": "all",
          "logMessage": "A gel goes into the pack."
        }
      }
    },
    "schedules": {
      "timeBlocks": [
        {
          "id": "dawn",
          "from": "05:00",
          "to": "07:00",
          "label": "Dawn",
          "worldFeeling": "Cold dawn preparation"
        },
        {
          "id": "morning",
          "from": "07:00",
          "to": "11:00",
          "label": "Morning",
          "worldFeeling": "Morning activity"
        },
        {
          "id": "day",
          "from": "11:00",
          "to": "18:00",
          "label": "Day",
          "worldFeeling": "Full activity"
        },
        {
          "id": "evening",
          "from": "18:00",
          "to": "22:00",
          "label": "Evening",
          "worldFeeling": "Evening slowdown"
        },
        {
          "id": "night",
          "from": "22:00",
          "to": "05:00",
          "label": "Night",
          "worldFeeling": "Isolation and fatigue"
        }
      ],
      "closingSoonMinutes": 60
    },
    "stageDistribution": {
      "stages": [
        {
          "from": "lieja",
          "to": "huy",
          "dominantFeeling": "Excitement and preparation",
          "typicalServices": [
            "full_services"
          ],
          "resourcePressure": "low",
          "notes": "Use Liège for full preparation before the first transition."
        },
        {
          "from": "huy",
          "to": "namur",
          "dominantFeeling": "Transition",
          "typicalServices": [
            "basic_town_services"
          ],
          "resourcePressure": "moderate",
          "notes": "Basic services remain available, but maintenance is less certain."
        },
        {
          "from": "namur",
          "to": "vallee_sauvage",
          "dominantFeeling": "Entering isolation",
          "typicalServices": [
            "services_becoming_scarce"
          ],
          "resourcePressure": "high",
          "notes": "Leave Namur prepared; the next stop is intentionally sparse."
        },
        {
          "from": "vallee_sauvage",
          "to": "ciney",
          "dominantFeeling": "Fatigue and maintenance",
          "typicalServices": [
            "workshop_important"
          ],
          "resourcePressure": "high",
          "notes": "Ciney is an important maintenance opportunity after isolation."
        },
        {
          "from": "ciney",
          "to": "rochefort",
          "dominantFeeling": "Recovery opportunity",
          "typicalServices": [
            "balanced_services"
          ],
          "resourcePressure": "moderate",
          "notes": "A good moment to rebuild bike condition and rider confidence."
        },
        {
          "from": "rochefort",
          "to": "dinant",
          "dominantFeeling": "Comfort and morale",
          "typicalServices": [
            "strong_food",
            "lodging"
          ],
          "resourcePressure": "low",
          "notes": "Food and lodging become strong recovery tools."
        },
        {
          "from": "dinant",
          "to": "givet",
          "dominantFeeling": "Border transition",
          "typicalServices": [
            "strategic_supplies"
          ],
          "resourcePressure": "moderate",
          "notes": "Prepare for a more exposed rhythm after Givet."
        },
        {
          "from": "givet",
          "to": "revin",
          "dominantFeeling": "Forest isolation",
          "typicalServices": [
            "limited_supplies",
            "camping"
          ],
          "resourcePressure": "high",
          "notes": "Services become scarce after Givet."
        },
        {
          "from": "revin",
          "to": "bogny",
          "dominantFeeling": "Exposure and exhaustion",
          "typicalServices": [
            "almost_none"
          ],
          "resourcePressure": "very_high",
          "notes": "Treat this as a pressure section, not a resupply section."
        },
        {
          "from": "bogny",
          "to": "anhee",
          "dominantFeeling": "Survival rhythm",
          "typicalServices": [
            "minimal_services"
          ],
          "resourcePressure": "high",
          "notes": "Minimal support means rider condition matters more than shopping."
        },
        {
          "from": "anhee",
          "to": "charleville",
          "dominantFeeling": "Final push",
          "typicalServices": [
            "services_increasing_again"
          ],
          "resourcePressure": "moderate",
          "notes": "Services return as the route approaches the finish city."
        }
      ]
    }
  }
};
