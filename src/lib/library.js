// Example ratings only. Real appliances vary by model: check the label or manual.
export const CATEGORIES = ['Cooking', 'Water heating', 'Cooling', 'Lighting', 'Entertainment', 'Computing', 'Other']

export const LIBRARY = [
  { id: 'led', name: 'LED bulb', category: 'Lighting', input: 'watts', watts: 10, hours: 5 },
  { id: 'incandescent', name: 'Incandescent bulb', category: 'Lighting', input: 'watts', watts: 60, hours: 5 },
  { id: 'tv', name: 'Television', category: 'Entertainment', input: 'watts', watts: 100, hours: 5 },
  { id: 'fan', name: 'Electric fan', category: 'Cooling', input: 'watts', watts: 60, hours: 8 },
  { id: 'laptop', name: 'Laptop', category: 'Computing', input: 'watts', watts: 50, hours: 4 },
  { id: 'desktop', name: 'Desktop computer', category: 'Computing', input: 'watts', watts: 200, hours: 4 },
  { id: 'kettle', name: 'Electric kettle', category: 'Cooking', input: 'watts', watts: 1800, hours: 0.5 },
  { id: 'iron', name: 'Electric iron', category: 'Other', input: 'watts', watts: 1200, hours: 0.5, note: 'An iron switches its heater on and off, so this may be a little high.' },
  { id: 'stove', name: 'Electric stove (hotplate)', category: 'Cooking', input: 'watts', watts: 1500, hours: 1.5 },
  { id: 'fridge', name: 'Refrigerator', category: 'Cooling', input: 'kwhDay', kwh: 1.2, note: 'A fridge cycles on and off. Use the kWh/day on its label if you can.' },
  { id: 'washer', name: 'Washing machine', category: 'Other', input: 'kwhCycle', kwh: 0.8, cyclesPerWeek: 3 },
  { id: 'microwave', name: 'Microwave', category: 'Cooking', input: 'watts', watts: 1000, hours: 0.3 },
  { id: 'heater', name: 'Water heater', category: 'Water heating', input: 'watts', watts: 2000, hours: 1 },
  { id: 'charger', name: 'Phone charger', category: 'Other', input: 'watts', watts: 10, hours: 3 },
  { id: 'pump', name: 'Water pump', category: 'Other', input: 'watts', watts: 750, hours: 1 },
]

export const INPUT_LABELS = {
  watts: 'Watts and hours',
  kwhDay: 'kWh per day',
  kwhCycle: 'kWh per cycle',
  kwhMonth: 'kWh per month',
}
