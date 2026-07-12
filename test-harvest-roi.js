const axios = require('axios');

const API_URL = 'http://localhost:8080/api';
const EMAIL = `roi_tester_${Date.now()}@agricost.com`;
const PASSWORD = 'password123';

async function testROI() {
    try {
        console.log(`👤 Registering: ${EMAIL}...`);
        await axios.post(`${API_URL}/auth/register`, {
            email: EMAIL,
            password: PASSWORD,
            firstName: "ROI",
            lastName: "Tester",
            phoneNumber: "0600000000"
        });

        console.log('🔐 Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: EMAIL,
            password: PASSWORD
        });
        const token = loginRes.data.token;
        const config = { headers: { Authorization: `Bearer ${token}` } };

        // 1. Create Crop
        console.log('\n🌱 Creating Crop (Wheat Field)...');
        const cropRes = await axios.post(`${API_URL}/crops`, {
            name: "Wheat Field",
            variety: "Durum",
            surfaceArea: 5,
            plantingDate: "2024-01-01"
        }, config);
        const cropId = cropRes.data.id;

        // 2. Add Cost (Seed): 5000 MAD
        console.log('\n💰 Adding Cost (5000 MAD)...');
        await axios.post(`${API_URL}/costs`, {
            cropId: cropId,
            category: "SEEDS",
            description: "Seeds purchase",
            amount: 5000,
            date: "2024-01-05"
        }, config);

        // 3. Add Harvest: 2000 KG @ 5 MAD/KG -> 10,000 MAD
        console.log('\n🌾 Adding Harvest (2000 KG @ 5 MAD/KG)...');
        const harvestRes = await axios.post(`${API_URL}/harvests`, {
            cropId: cropId,
            date: "2024-06-15",
            quantity: 2000,
            unit: "KG",
            unitPrice: 5,
            customer: "Cooperative",
            notes: "Good quality"
        }, config);

        console.log(`✅ Harvest Created ID: ${harvestRes.data.id}, Revenue: ${harvestRes.data.revenue}`);

        // 4. Verify Crop Revenue
        console.log('\n🔍 Verifying Crop Revenue...');
        const revRes = await axios.get(`${API_URL}/harvests/crop/${cropId}/revenue`, config);
        console.log(`   Expected: 10000, Actual: ${revRes.data}`);

        if (parseFloat(revRes.data) === 10000) {
            console.log('✅ Revenue Check Passed');
        } else {
            console.log('❌ Revenue Check Failed');
        }

        // 5. Verify ROI on Dashboard
        console.log('\n📊 Verifying Dashboard ROI...');
        const statsRes = await axios.get(`${API_URL}/stats/summary`, config);
        const s = statsRes.data;
        console.log(`   Spent: ${s.totalSpent}, Revenue: ${s.totalRevenue}, ROI: ${s.roiEstimate}%`);

        // ROI = (10000 - 5000) / 5000 * 100 = 100%
        if (s.roiEstimate === 100.0) {
            console.log('✅ ROI Check Passed (100%)');
        } else {
            console.log('❌ ROI Check Failed');
        }

    } catch (error) {
        console.error('❌ Error:', error.response ? JSON.stringify(error.response.data) : error.message);
    }
}

testROI();
