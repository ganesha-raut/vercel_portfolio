const http = require('http');

http.get('http://localhost:3000/api/portfolio-data', (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    try {
      const parsed = JSON.parse(data);
      console.log('SUCCESS! Loaded data keys:', Object.keys(parsed));
      console.log('Projects count:', parsed.projects?.length);
      console.log('Skills count:', parsed.skills?.length);
    } catch (e) {
      console.log('Error parsing response:', e.message);
      console.log('Raw response:', data.substring(0, 500));
    }
  });
}).on('error', (err) => {
  console.error('Fetch error:', err.message);
});
