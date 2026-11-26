// Fictional sample household shown in demo mode. Not real readings.
export const DEMO_TARIFF = 2

export const DEMO_APPLIANCES = [
  { id: 'd1', name: 'Electric stove', nameKey: 'lib.stove', category: 'Cooking', qty: 1, input: 'watts', watts: 1500, hours: 1.5, source: 'Label' },
  { id: 'd2', name: 'Water heater', nameKey: 'lib.heater', category: 'Water heating', qty: 1, input: 'watts', watts: 2000, hours: 1, source: 'Library' },
  { id: 'd3', name: 'Refrigerator', nameKey: 'lib.fridge', category: 'Cooling', qty: 1, input: 'kwhDay', kwh: 1.2, source: 'Label' },
  { id: 'd4', name: 'Electric kettle', nameKey: 'lib.kettle', category: 'Cooking', qty: 1, input: 'watts', watts: 1800, hours: 0.5, source: 'Library' },
  { id: 'd5', name: 'Electric iron', nameKey: 'lib.iron', category: 'Other', qty: 1, input: 'watts', watts: 1200, hours: 0.5, source: 'Estimate' },
  { id: 'd6', name: 'Television', nameKey: 'lib.tv', category: 'Entertainment', qty: 1, input: 'watts', watts: 100, hours: 5, source: 'Label' },
  { id: 'd7', name: 'Electric fan', nameKey: 'lib.fan', category: 'Cooling', qty: 1, input: 'watts', watts: 60, hours: 8, source: 'Library' },
  { id: 'd8', name: 'LED bulbs', nameKey: 'lib.ledPlural', category: 'Lighting', qty: 6, input: 'watts', watts: 10, hours: 5, source: 'Label' },
]

export const DEMO_WEEK = [
  { day: 'Mon', kwh: 7.4 }, { day: 'Tue', kwh: 8.0 }, { day: 'Wed', kwh: 8.3 }, { day: 'Thu', kwh: 7.8 },
  { day: 'Fri', kwh: 8.5 }, { day: 'Sat', kwh: 8.9 }, { day: 'Sun', kwh: 8.6 },
]

export const DEMO_SNAPSHOTS = [{ id: 's1', label: 'Last month', labelKey: 'demo.lastMonth', kwhMonth: 231 }]
