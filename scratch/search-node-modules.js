const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\Users\\rautg\\Downloads\\portfolio_new\\node_modules\\z-ai-web-dev-sdk';
const searchTerm = 'df2586bf';

function searchDir(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      searchDir(filePath);
    } else {
      const content = fs.readFileSync(filePath, 'utf8');
      if (content.toLowerCase().includes(searchTerm.toLowerCase())) {
        console.log(`Found in file: ${filePath}`);
      }
    }
  }
}

console.log(`Searching node_modules/z-ai-web-dev-sdk for: ${searchTerm}`);
searchDir(rootDir);
console.log('Search complete.');
