const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('--- Favicon Padding Trimming Script ---');
  
  const inputPath = path.join(__dirname, '../public/favicon.png');
  const outputPath = path.join(__dirname, '../public/favicon-trimmed.png');
  
  if (!fs.existsSync(inputPath)) {
    console.error('Error: public/favicon.png not found!');
    process.exit(1);
  }
  
  console.log('Trimming transparency padding from favicon...');
  await sharp(inputPath)
    .trim() // Automatically removes transparent borders
    .toFile(outputPath);
    
  console.log('Replacing original favicon with trimmed version...');
  fs.copyFileSync(outputPath, inputPath);
  
  // Also copy to favicon.ico format
  const icoPath = path.join(__dirname, '../public/favicon.ico');
  fs.copyFileSync(outputPath, icoPath);
  
  // Cleanup temporary file
  fs.unlinkSync(outputPath);
  
  console.log('Trimming completed successfully!');
}

main().catch(err => {
  console.error('Error trimming favicon:', err);
  process.exit(1);
});
