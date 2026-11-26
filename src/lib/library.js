// Example ratings only. Real appliances vary by model: check the label or manual.
export const CATEGORIES = ['Cooking', 'Water heating', 'Cooling', 'Lighting', 'Entertainment', 'Computing', 'Other']

export const LIBRARY = [
  { id: 'led', nameKey: 'lib.led', name: 'LED bulb', category: 'Lighting', input: 'watts', watts: 10, hours: 5 },
  { id: 'incandescent', nameKey: 'lib.incandescent', name: 'Incandescent bulb', category: 'Lighting', input: 'watts', watts: 60, hours: 5 },
  { id: 'tv', nameKey: 'lib.tv', name: 'Television', category: 'Entertainment', input: 'watts', watts: 100, hours: 5 },
  { id: 'fan', nameKey: 'lib.fan', name: 'Electric fan', category: 'Cooling', input: 'watts', watts: 60, hours: 8 },
  { id: 'laptop', nameKey: 'lib.laptop', name: 'Laptop', category: 'Computing', input: 'watts', watts: 50, hours: 4 },
  { id: 'desktop', nameKey: 'lib.desktop', name: 'Desktop computer', category: 'Computing', input: 'watts', watts: 200, hours: 4 },
  { id: 'kettle', nameKey: 'lib.kettle', name: 'Electric kettle', category: 'Cooking', input: 'watts', watts: 1800, hours: 0.5 },
  { id: 'iron', nameKey: 'lib.iron', name: 'Electric iron', category: 'Other', input: 'watts', watts: 1200, hours: 0.5, noteKey: 'lib.note.iron' },
  { id: 'stove', nameKey: 'lib.stove', name: 'Electric stove', category: 'Cooking', input: 'watts', watts: 1500, hours: 1.5 },
  { id: 'fridge', nameKey: 'lib.fridge', name: 'Refrigerator', category: 'Cooling', input: 'kwhDay', kwh: 1.2, noteKey: 'lib.note.fridge' },
  { id: 'washer', nameKey: 'lib.washer', name: 'Washing machine', category: 'Other', input: 'kwhCycle', kwh: 0.8, cyclesPerWeek: 3 },
  { id: 'microwave', nameKey: 'lib.microwave', name: 'Microwave', category: 'Cooking', input: 'watts', watts: 1000, hours: 0.3 },
  { id: 'heater', nameKey: 'lib.heater', name: 'Water heater', category: 'Water heating', input: 'watts', watts: 2000, hours: 1 },
  { id: 'charger', nameKey: 'lib.charger', name: 'Phone charger', category: 'Other', input: 'watts', watts: 10, hours: 3 },
  { id: 'pump', nameKey: 'lib.pump', name: 'Water pump', category: 'Other', input: 'watts', watts: 750, hours: 1 },
]

export const INPUT_LABELS = {
  watts: 'Watts and hours',
  kwhDay: 'kWh per day',
  kwhCycle: 'kWh per cycle',
  kwhMonth: 'kWh per month',
}
