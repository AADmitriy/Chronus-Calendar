import app from './API/prod.js';

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Production server running on port ${PORT}`));