const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\Users\\rautg\\Downloads\\portfolio_new';
const searchTerm = 'gXv9C6sE1f';

function searchDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.next' && file !== '.git') {
        searchDir(filePath);
      }
    } else {
      const content = fs.readFileSync(filePath, 'utf8');
      if (content.toLowerCase().includes(searchTerm.toLowerCase())) {
        console.log(`Found in file: ${filePath}`);
      }
    }
  }
}

console.log(`Searching all files for: ${searchTerm}`);
searchDir(rootDir);
console.log('Search complete.');
