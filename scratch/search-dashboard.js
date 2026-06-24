const fs = require('fs');
const filePath = 'c:\\Users\\rautg\\Downloads\\portfolio_new\\src\\components\\portfolio\\AdminDashboard.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

console.log('Searching for lottie or json in AdminDashboard.tsx...');
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.toLowerCase().includes('lottie') || line.toLowerCase().includes('json')) {
    console.log(`Line ${i + 1}: ${line.trim()}`);
  }
}
console.log('Done.');
