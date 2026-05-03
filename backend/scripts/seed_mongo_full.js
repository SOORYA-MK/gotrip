/* eslint-disable no-console */
require('dotenv').config();
const { connectMongo } = require('../config/mongodb');
const TravelListing = require('../models/TravelListing');

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getTime() + n * 24 * 60 * 60 * 1000);

const main = async () => {
  await connectMongo();

  const today = startOfDay(new Date());

  const flightRoutes = [
    { route_id: 1, source: 'Chennai', destination: 'Bangalore', carrier: 'IndiGo', code: '6E' },
    { route_id: 2, source: 'Chennai', destination: 'Mumbai', carrier: 'Air India', code: 'AI' },
    { route_id: 3, source: 'Chennai', destination: 'Delhi', carrier: 'Vistara', code: 'UK' },
    { route_id: 4, source: 'Chennai', destination: 'Hyderabad', carrier: 'SpiceJet', code: 'SG' },
    { route_id: 5, source: 'Chennai', destination: 'Kolkata', carrier: 'Akasa Air', code: 'QP' },
    { route_id: 6, source: 'Bangalore', destination: 'Chennai', carrier: 'IndiGo', code: '6E' },
    { route_id: 7, source: 'Bangalore', destination: 'Mumbai', carrier: 'Vistara', code: 'UK' },
    { route_id: 8, source: 'Bangalore', destination: 'Delhi', carrier: 'Air India', code: 'AI' },
    { route_id: 9, source: 'Bangalore', destination: 'Hyderabad', carrier: 'IndiGo', code: '6E' },
    { route_id: 10, source: 'Mumbai', destination: 'Delhi', carrier: 'IndiGo', code: '6E' },
    { route_id: 11, source: 'Mumbai', destination: 'Goa', carrier: 'Akasa Air', code: 'QP' },
    { route_id: 12, source: 'Delhi', destination: 'Bangalore', carrier: 'Vistara', code: 'UK' },
    { route_id: 13, source: 'Delhi', destination: 'Mumbai', carrier: 'Air India', code: 'AI' },
    { route_id: 14, source: 'Hyderabad', destination: 'Goa', carrier: 'SpiceJet', code: 'SG' },
    { route_id: 15, source: 'Kolkata', destination: 'Chennai', carrier: 'Air India', code: 'AI' },
  ];

  const flightTimes = [
    { hr: 6, mn: 0 },
    { hr: 9, mn: 30 },
    { hr: 12, mn: 0 },
    { hr: 15, mn: 30 },
    { hr: 18, mn: 0 },
  ];

  const busRoutes = [
    { route_id: 1, source: 'Chennai', destination: 'Bangalore', operator: 'SRS Travels' },
    { route_id: 2, source: 'Chennai', destination: 'Coimbatore', operator: 'KPN Travels' },
    { route_id: 3, source: 'Chennai', destination: 'Madurai', operator: 'Parveen Travels' },
    { route_id: 4, source: 'Bangalore', destination: 'Chennai', operator: 'VRL Travels' },
    { route_id: 5, source: 'Bangalore', destination: 'Hyderabad', operator: 'Orange Travels' },
    { route_id: 6, source: 'Mumbai', destination: 'Pune', operator: 'VRL Travels' },
    { route_id: 7, source: 'Delhi', destination: 'Agra', operator: 'UPSRTC' },
    { route_id: 8, source: 'Hyderabad', destination: 'Goa', operator: 'Orange Travels' },
    { route_id: 9, source: 'Kochi', destination: 'Bangalore', operator: 'KSRTC' },
    { route_id: 10, source: 'Coimbatore', destination: 'Bangalore', operator: 'SRS Travels' },
    { route_id: 11, source: 'Mumbai', destination: 'Goa', operator: 'Neeta Travels' },
    { route_id: 12, source: 'Bangalore', destination: 'Goa', operator: 'VRL Travels' },
  ];

  const busTimes = [{ hr: 6 }, { hr: 20 }, { hr: 22 }];

  const packageRoutes = [
    { route_id: 1, source: 'Chennai', destination: 'Goa', nights: 4 },
    { route_id: 2, source: 'Bangalore', destination: 'Goa', nights: 4 },
    { route_id: 3, source: 'Delhi', destination: 'Jaipur', nights: 6 },
    { route_id: 4, source: 'Mumbai', destination: 'Goa', nights: 4 },
    { route_id: 5, source: 'Bangalore', destination: 'Kochi', nights: 5 },
    { route_id: 6, source: 'Chennai', destination: 'Kochi', nights: 5 },
    { route_id: 7, source: 'Delhi', destination: 'Manali', nights: 6 },
    { route_id: 8, source: 'Mumbai', destination: 'Udaipur', nights: 5 },
    { route_id: 9, source: 'Kolkata', destination: 'Darjeeling', nights: 5 },
    { route_id: 10, source: 'Hyderabad', destination: 'Goa', nights: 4 },
  ];

  const packageOffsets = [2, 6, 10, 14, 18, 22, 26, 30];

  const ops = [];

  // Flights: 14 days
  for (const r of flightRoutes) {
    for (let day_offset = 0; day_offset <= 13; day_offset++) {
      const departureDate = addDays(today, day_offset);
      const yyyy = departureDate.getFullYear();
      const mm = String(departureDate.getMonth() + 1).padStart(2, '0');
      const dd = String(departureDate.getDate()).padStart(2, '0');
      const dateKey = `${yyyy}-${mm}-${dd}`;

      for (const t of flightTimes) {
        const timeKey = `${String(t.hr).padStart(2, '0')}:${String(t.mn).padStart(2, '0')}`;
        const seed_key = `flight|${r.source}|${r.destination}|${dateKey}|${timeKey}`;

        const dep = new Date(yyyy, departureDate.getMonth(), departureDate.getDate(), t.hr, t.mn, 0);
        const arr = new Date(dep.getTime() + (2 * 60 + 15) * 60 * 1000);

        const price = 3500 + r.route_id * 45 + day_offset * 25 + t.hr * 12;
        const available_seats = 20 + ((r.route_id * 7 + day_offset * 3 + t.hr) % 160);
        const class_type = r.route_id % 3 === 0 ? 'economy' : r.route_id % 3 === 1 ? 'business' : 'first';
        const rating = 3.8 + ((r.route_id + day_offset + t.hr) % 12) / 10;

        ops.push({
          updateOne: {
            filter: { seed_key },
            update: {
              $setOnInsert: {
                seed_key,
                type: 'flight',
                title: `${r.source} → ${r.destination} ${r.carrier} ${dd} ${departureDate.toLocaleString('en', { month: 'short' })}`,
                source: r.source,
                destination: r.destination,
                departure_time: dep,
                arrival_time: arr,
                price,
                available_seats,
                total_seats: 180,
                airline_bus: r.carrier,
                flight_bus_number: `${r.code}-${String(100 + r.route_id * 9 + day_offset * 2 + t.hr).padStart(3, '0')}`,
                class_type,
                amenities: ['Meal', 'WiFi', 'USB Charging'],
                image_url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800',
                rating,
                is_active: true,
              },
            },
            upsert: true,
          },
        });
      }
    }
  }

  // Buses: 21 days
  for (const r of busRoutes) {
    for (let day_offset = 0; day_offset <= 20; day_offset++) {
      const departureDate = addDays(today, day_offset);
      const yyyy = departureDate.getFullYear();
      const mm = String(departureDate.getMonth() + 1).padStart(2, '0');
      const dd = String(departureDate.getDate()).padStart(2, '0');
      const dateKey = `${yyyy}-${mm}-${dd}`;

      for (const t of busTimes) {
        const timeKey = `${String(t.hr).padStart(2, '0')}:00`;
        const seed_key = `bus|${r.source}|${r.destination}|${dateKey}|${timeKey}`;

        const dep = new Date(yyyy, departureDate.getMonth(), departureDate.getDate(), t.hr, 0, 0);
        const arr = new Date(dep.getTime() + (6 * 60 + 30) * 60 * 1000);

        const price = 299 + r.route_id * 22 + day_offset * 6 + t.hr * 3;
        const available_seats = 5 + ((r.route_id * 5 + day_offset + t.hr) % 40);
        const class_type = r.route_id % 3 === 0 ? 'ac' : r.route_id % 3 === 1 ? 'non-ac' : 'sleeper';
        const rating = 3.6 + ((r.route_id + day_offset + t.hr) % 11) / 10;

        ops.push({
          updateOne: {
            filter: { seed_key },
            update: {
              $setOnInsert: {
                seed_key,
                type: 'bus',
                title: `${r.source} → ${r.destination} ${r.operator} ${dd} ${departureDate.toLocaleString('en', { month: 'short' })}`,
                source: r.source,
                destination: r.destination,
                departure_time: dep,
                arrival_time: arr,
                price,
                available_seats,
                total_seats: 45,
                airline_bus: r.operator,
                flight_bus_number: `BUS-${String(10 + r.route_id * 7 + day_offset).padStart(3, '0')}`,
                class_type,
                amenities: ['AC', 'Charging', 'Water Bottle'],
                image_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800',
                rating,
                is_active: true,
              },
            },
            upsert: true,
          },
        });
      }
    }
  }

  // Packages: 8 start days
  for (const r of packageRoutes) {
    for (const day_offset of packageOffsets) {
      const startDate = addDays(today, day_offset);
      const yyyy = startDate.getFullYear();
      const mm = String(startDate.getMonth() + 1).padStart(2, '0');
      const dd = String(startDate.getDate()).padStart(2, '0');
      const dateKey = `${yyyy}-${mm}-${dd}`;
      const seed_key = `package|${r.source}|${r.destination}|${dateKey}|${r.nights}N`;

      const dep = new Date(yyyy, startDate.getMonth(), startDate.getDate(), 9, 0, 0);
      const arr = new Date(yyyy, startDate.getMonth(), startDate.getDate() + r.nights, 18, 0, 0);

      const price = 14999 + r.route_id * 799 + day_offset * 199;
      const available_seats = 1 + ((r.route_id + day_offset) % 18);
      const class_type = r.route_id % 3 === 0 ? 'economy' : r.route_id % 3 === 1 ? 'business' : 'first';
      const rating = 4.2 + ((r.route_id + day_offset) % 8) / 10;

      ops.push({
        updateOne: {
          filter: { seed_key },
          update: {
            $setOnInsert: {
              seed_key,
              type: 'package',
              title: `${r.destination} Getaway ${r.nights}N/${r.nights + 1}D (From ${r.source})`,
              source: r.source,
              destination: r.destination,
              departure_time: dep,
              arrival_time: arr,
              price,
              available_seats,
              total_seats: 20,
              airline_bus: 'GoTrip Holidays',
              flight_bus_number: `PKG-${String(100 + r.route_id * 9 + day_offset).padStart(3, '0')}`,
              class_type,
              amenities: ['Hotel Stay', 'Breakfast', 'Sightseeing', 'Transfers'],
              image_url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800',
              rating,
              is_active: true,
            },
          },
          upsert: true,
        },
      });
    }
  }

  const chunkSize = 1000;
  for (let i = 0; i < ops.length; i += chunkSize) {
    const chunk = ops.slice(i, i + chunkSize);
    // ordered:false to continue on dup-key races
    await TravelListing.bulkWrite(chunk, { ordered: false });
  }

  const counts = await TravelListing.aggregate([
    { $group: { _id: '$type', total: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  console.log('✅ Seed complete');
  console.table(counts.map((c) => ({ type: c._id, total: c.total })));

  process.exit(0);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
