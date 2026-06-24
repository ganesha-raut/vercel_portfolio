const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\Users\\rautg\\Downloads\\portfolio_new\\node_modules';
const searchTerm = 'df2586bf';

function searchDir(dir) {
  try {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        // Skip massive common folders to make it fast
        if (file !== '.bin' && file !== '.cache' && file !== 'typescript' && file !== '@types' && file !== 'three' && file !== 'recharts') {
          searchDir(filePath);
        }
      } else {
        // Only read JS/JSON/TS files
        const ext = path.extname(file);
        if (['.js', '.json', '.html', '.css', '.mjs', '.cjs'].includes(ext)) {
          const content = fs.readFileSync(filePath, 'utf8');
          if (content.toLowerCase().includes(searchTerm.toLowerCase())) {
            console.log(`Found in file: ${filePath}`);
          }
        }
      }
    }
  } catch (e) {
    // Ignore errors
  }
}

console.log(`Searching all node_modules for: ${searchTerm}`);
searchDir(rootDir);
console.log('Search complete.');
