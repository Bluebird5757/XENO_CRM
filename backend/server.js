require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

connectDB(MONGO_URI);

// routes
app.use('/api/customers', require('./routes/customers'));
app.use('/api/campaigns', require('./routes/campaigns'));
app.use('/api/segments', require('./routes/segments'));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/segments", require("./routes/segments"));

app.get('/', (req, res) => res.send('Xeno CRM backend is running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

