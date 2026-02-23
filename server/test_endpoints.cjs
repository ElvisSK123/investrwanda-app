const http = require('http');

// First get a token by logging in
function makeRequest(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: `/api${path}`,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };
    if (token) options.headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function main() {
  try {
    // Login as investor (kagabashimwa@gmail.com)
    console.log('=== LOGIN AS INVESTOR ===');
    // Login as investor - use a test investor account
    // First register a fresh one to be sure
    const regRes = await makeRequest('POST', '/auth/register', {
      full_name: 'Test Investor',
      email: 'testinvestor_check@test.com',
      password: 'Test1234!',
      role: 'investor'
    });
    console.log('Register status:', regRes.status);
    
    let token, userId;
    if (regRes.status === 201 || regRes.status === 200) {
      token = regRes.body.token || regRes.body.accessToken;
      userId = regRes.body.user?.id;
    } else {
      // Already exists, login
      const loginRes = await makeRequest('POST', '/auth/login', {
        email: 'testinvestor_check@test.com',
        password: 'Test1234!'
      });
      console.log('Login status:', loginRes.status);
      if (loginRes.status !== 200) {
        console.log('Login failed:', JSON.stringify(loginRes.body));
        return;
      }
      token = loginRes.body.token || loginRes.body.accessToken;
      userId = loginRes.body.user?.id;
    }
    
    console.log('Token received:', !!token, 'User ID:', userId);

    // Test GET /api/conversations
    console.log('\n=== GET CONVERSATIONS ===');
    const convRes = await makeRequest('GET', '/conversations?limit=50', null, token);
    console.log('Status:', convRes.status);
    console.log('Body:', JSON.stringify(convRes.body).substring(0, 200));

    // Test GET /api/meetings
    console.log('\n=== GET MEETINGS ===');
    const meetRes = await makeRequest('GET', '/meetings', null, token);
    console.log('Status:', meetRes.status);
    console.log('Body:', JSON.stringify(meetRes.body).substring(0, 200));

    // Test GET available meetings for founder 24
    console.log('\n=== GET AVAILABLE MEETINGS FOR FOUNDER 24 ===');
    const availRes = await makeRequest('GET', '/meetings/available/24', null, token);
    console.log('Status:', availRes.status);
    console.log('Body:', JSON.stringify(availRes.body).substring(0, 200));

    // Test POST /api/conversations (send message to founder 24)
    console.log('\n=== SEND MESSAGE TO FOUNDER 24 ===');
    const msgRes = await makeRequest('POST', '/conversations', {
      participant_id: 24,
      listing_id: 13,
      initial_message: 'Hello! I am interested in your Manufacturing & Export project.'
    }, token);
    console.log('Status:', msgRes.status);
    console.log('Body:', JSON.stringify(msgRes.body).substring(0, 300));

    // Test POST /api/meetings (book meeting with founder 24)
    console.log('\n=== BOOK MEETING WITH FOUNDER 24 ===');
    const tomorrow = new Date(Date.now() + 86400000);
    const scheduled_at = `${tomorrow.toISOString().split('T')[0]}T10:00:00`;
    const bookRes = await makeRequest('POST', '/meetings', {
      title: 'Meeting regarding Manufacturing & Export project',
      scheduled_at: scheduled_at,
      listing_id: 13,
      host_id: 24,
      meeting_type: 'video',
      location: 'Virtual Zoom',
      duration_minutes: 30
    }, token);
    console.log('Status:', bookRes.status);
    console.log('Body:', JSON.stringify(bookRes.body).substring(0, 300));

    console.log('\n=== ALL TESTS COMPLETE ===');

  } catch (e) {
    console.error('Test error:', e.message);
  }
}

main();
