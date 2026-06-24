const fs = require('fs');
const path = require('path');

const dbPath = 'c:\\Users\\rautg\\Downloads\\portfolio_new\\db\\custom.db';
if (fs.existsSync(dbPath)) {
  const content = fs.readFileSync(dbPath);
  const str = content.toString('utf8');
  const term = 'df2586bf';
  if (str.toLowerCase().includes(term.toLowerCase())) {
    console.log(`Found in sqlite db!`);
    
    // Find context
    const idx = str.toLowerCase().indexOf(term.toLowerCase());
    console.log(str.substring(Math.max(0, idx - 100), Math.min(str.length, idx + 200)));
  } else {
    console.log('Not found in sqlite db.');
  }
} else {
  console.log('custom.db does not exist');
}
