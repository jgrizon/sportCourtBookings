const express = require('express');

const app = express();
const PORT = 30063;

app.use(express.json());


app.get('/api/health', (req, res) => {
    res.json({status: 'ok'})
});

app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`)
});
