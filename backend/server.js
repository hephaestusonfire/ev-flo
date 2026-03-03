require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
app.use(cors());
app.use(express.json());

const API_KEYS = {
  rc: process.env.RC_API_KEY || 'your_apimall_rc_key_here',
  gst: process.env.GST_API_KEY || 'your_apimall_gst_key_here'
};

// RC Fetch (VAHAN)
app.get('/api/rc', async (req, res) => {
  const { plate } = req.query;
  if (!plate) return res.status(400).json({ error: 'Plate required' });
  try {
    // Replace with your RC provider (apimall, cashfree, etc.)
    const response = await axios.get(`https://api.apimall.in/v1/vehicle/rc?plate=${plate}`, {
      headers: { 'Authorization': `Bearer ${API_KEYS.rc}` }
    });
    res.json({
      plate,
      model: response.data.model || 'Unknown',
      fuel: response.data.fuelType || 'Electric',
      rto: response.data.rtoOffice || 'Unknown',
      owner: response.data.ownerName || 'N/A'
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GST Verify
app.get('/api/gst-verify', async (req, res) => {
  const { gstin } = req.query;
  if (!gstin) return res.status(400).json({ error: 'GSTIN required' });
  try {
    const response = await axios.get(`https://api.apimall.in/v1/gst/verify?gstin=${gstin}`, {
      headers: { 'Authorization': `Bearer ${API_KEYS.gst}` }
    });
    res.json({
      gstin,
      status: response.data.status || 'Active',
      legalName: response.data.legalName || 'N/A',
      address: response.data.address || 'N/A'
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Fleet realtime mock (15 vehicles, Mumbai area) — for EVFlow Home fleet dashboard
const MUMBAI = { lat: 19.076, lng: 72.8777 };
const DRIVERS = ['Ramesh K.', 'Suresh P.', 'Vijay M.', 'Priya S.', 'Anil D.', 'Kavita R.', null, null, null];
const plates = ['MH01AB1001', 'MH02CD2002', 'MH03EF3003', 'MH04GH4004', 'MH05IJ5005', 'MH06KL6006', 'MH07MN7007', 'MH08OP8008', 'MH09QR9009', 'MH10ST1010', 'MH12UV1201', 'MH13WX1302', 'MH14YZ1403', 'MH15AB1504', 'MH16CD1605'];

// Personal vehicle (single) — for EVFlow Home personal dashboard
app.get('/api/vehicles', (req, res) => {
  if (req.query.role !== 'personal') return res.json([]);
  res.json({
    soc: 78,
    rangeKm: 250,
    model: 'Nexon EV',
    status: 'Ready to Drive',
    chargeTimeEstMinutes: 45,
  });
});

// Nearby chargers for personal (Mumbai)
const MUMBAI_CHARGERS = [
  { id: 1, name: 'Tata Power, Bandra', lat: 19.06, lng: 72.83, status: 'available', kw: 25, price: 12 },
  { id: 2, name: 'Ather Grid, Andheri', lat: 19.11, lng: 72.85, status: 'available', kw: 7, price: 0 },
  { id: 3, name: 'ChargeZone, Dadar', lat: 19.02, lng: 72.84, status: 'busy', kw: 50, price: 18 },
  { id: 4, name: 'BPCL EV, Worli', lat: 18.99, lng: 72.81, status: 'available', kw: 30, price: 15 },
  { id: 5, name: 'Fortum, BKC', lat: 19.06, lng: 72.87, status: 'available', kw: 22, price: 14 },
  { id: 6, name: 'Zeon, Powai', lat: 19.12, lng: 72.91, status: 'down', kw: 30, price: 14 },
  { id: 7, name: 'EESL, Kurla', lat: 19.07, lng: 72.88, status: 'available', kw: 15, price: 10 },
  { id: 8, name: 'Magenta, Juhu', lat: 19.10, lng: 72.82, status: 'busy', kw: 22, price: 12 },
  { id: 9, name: 'EVRE, Santacruz', lat: 19.08, lng: 72.84, status: 'available', kw: 25, price: 13 },
  { id: 10, name: 'Charzer, Goregaon', lat: 19.16, lng: 72.85, status: 'available', kw: 7, price: 0 },
];
app.get('/api/chargers/nearby', (req, res) => {
  res.json(MUMBAI_CHARGERS);
});

app.get('/api/chargers/realtime', (req, res) => {
  if (req.query.personal === 'true') {
    return res.json(MUMBAI_CHARGERS);
  }
  const vehicles = plates.map((plate, i) => {
    const s = Math.abs(plate.split('').reduce((h, c) => (h << 5) - h + c.charCodeAt(0), 0));
    const soc = 10 + (s % 91);
    const status = soc < 30 ? 'Low' : (i % 5 === 2 ? 'Charging' : 'Idle');
    return {
      id: `v-${plate}`,
      plate,
      soc,
      driver: DRIVERS[i % DRIVERS.length],
      status,
      lat: MUMBAI.lat + (s % 100) / 5000 - 0.01,
      lng: MUMBAI.lng + ((s >> 4) % 100) / 5000 - 0.01,
    };
  });
  res.json(vehicles);
});

app.listen(3001, () => console.log('Proxy on http://localhost:3001'));
