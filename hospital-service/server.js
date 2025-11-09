const express = require('express');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors()); // 允許所有來源的請求
app.use(express.json()); // 解析 JSON 請求體
const port = 3000;

// 取得 QR Code
app.get('/get-qrcode', async (req, res) => {
    try {
        const transactionId = uuidv4(); // 自動產生 UUID
        const apiUrl = `https://verifier-sandbox.wallet.gov.tw/api/oidvp/qrcode?ref=00000000_lai1&transactionId=${transactionId}`;

        const apiResponse = await axios.get(apiUrl, {
            headers: {
                'accept': '*/*',
                'Access-Token': 'yzAN5AJRtb9NT7Wf4vU5a60fUKYboD9P'
            }
        }).catch(err => {
            console.error('QR Code API 錯誤:', err.response ? err.response.data : err.message);
            throw err;
        });

        res.json({ ...apiResponse.data, transactionId }); // 將 transactionId 加入回傳資料
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 取得病例結果
app.post('/get-case-result', async (req, res) => {
    try {
        const { transactionId } = req.body;
        if (!transactionId) {
            return res.status(400).json({ error: '缺少 transactionId' });
        }

        const apiUrl = 'https://verifier-sandbox.wallet.gov.tw/api/oidvp/result';
        const apiResponse = await axios.post(apiUrl, { transactionId }, {
            headers: {
                'accept': '*/*',
                'Access-Token': 'yzAN5AJRtb9NT7Wf4vU5a60fUKYboD9P',
                'Content-Type': 'application/json'
            }
        }).catch(err => {
            console.error('病例 API 錯誤:', err.response ? err.response.data : err.message);
            throw err;
        });

        res.json(apiResponse.data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`伺服器運行在 http://localhost:${port}`);
});