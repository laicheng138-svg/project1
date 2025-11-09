// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

// 動態導入 node-fetch
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

app.post('/apply', async (req, res) => {
    const { ecpn, name, id_number, ad_birthday, ah } = req.body;

    const apiBody = {
        vcUid: '00000000_09091212',
        issuanceDate: '20251011',
        expiredDate: '20261010',
        fields: [
            { ename: 'id_number', content: id_number },
            { ename: 'ad_birthday', content: ad_birthday },
            { ename: 'name', content: name },
            { ename: 'ecpn', content: ecpn },
            { ename: 'ah', content: ah }
        ]
    };

    try {
        const apiResponse = await fetch('https://issuer-sandbox.wallet.gov.tw/api/qrcode/data', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'Access-Token': 'V40zUYoKiF3iqrygv9UtsmYOTYd0tYWS',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(apiBody)
        });

        const responseBody = await apiResponse.text();
        console.log('API Response Status:', apiResponse.status);
        console.log('API Response Body:', responseBody);

        if (!apiResponse.ok) {
            throw new Error(`API 請求失敗: ${apiResponse.status} - ${responseBody}`);
        }

        const apiResult = JSON.parse(responseBody);
        res.json(apiResult);
    } catch (error) {
        console.error('Error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});