const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'src', 'index.css');
let content = fs.readFileSync(cssPath, 'utf8');

// Replace input background and border for dark theme
content = content.replace(
  /border: 1px solid rgba\(148, 163, 184, 0\.26\);/g,
  'border: 1px solid rgba(255, 255, 255, 0.12);'
);
content = content.replace(
  /background: rgba\(255, 255, 255, 0\.88\);/g,
  'background: rgba(9, 9, 11, 0.6);'
);

// Focus background
content = content.replace(
  /background: rgba\(255, 255, 255, 0\.98\);/g,
  'background: rgba(24, 24, 27, 0.9);'
);

// Focus box-shadow and border
content = content.replace(
  /box-shadow: 0 0 0 4px rgba\(20, 184, 166, 0\.12\);/g,
  'box-shadow: 0 0 0 4px rgba(20, 184, 166, 0.25);'
);

// secondary-btn classes
content = content.replace(
  /background: rgba\(255, 255, 255, 0\.82\);/g,
  'background: rgba(255, 255, 255, 0.08);'
);
content = content.replace(
  /border: 1px solid rgba\(15, 23, 42, 0\.08\);/g,
  'border: 1px solid rgba(255, 255, 255, 0.12);'
);
content = content.replace(
  /color: #0f172a;/g,
  'color: #f4f4f5;'
);
content = content.replace(
  /color: #334155;/g,
  'color: #e4e4e7;' // Used in field-label
);

// Ghost btn
content = content.replace(
  /background: rgba\(255, 255, 255, 0\.45\);/g,
  'background: rgba(255, 255, 255, 0.04);'
);
content = content.replace(
  /color: #475569;/g,
  'color: #a1a1aa;'
);
content = content.replace(
  /background: rgba\(255, 255, 255, 0\.78\);/g,
  'background: rgba(255, 255, 255, 0.12);'
);

// Chips and Badges
content = content.replace(
  /background: rgba\(255, 255, 255, 0\.72\);/g,
  'background: rgba(255, 255, 255, 0.08);'
);
content = content.replace(
  /background: rgba\(255, 255, 255, 0\.74\);/g,
  'background: rgba(255, 255, 255, 0.1);'
);
content = content.replace(
  /background: rgba\(255, 255, 255, 0\.62\);/g,
  'background: rgba(255, 255, 255, 0.03);'
);

// Surface Cards
content = content.replace(
  /border: 1px solid rgba\(255, 255, 255, 0\.64\);/g,
  'border: 1px solid rgba(255, 255, 255, 0.1);'
);
content = content.replace(
  /border: 1px solid rgba\(255, 255, 255, 0\.72\);/g,
  'border: 1px solid rgba(255, 255, 255, 0.15);'
);
content = content.replace(
  /border: 1px solid rgba\(255, 255, 255, 0\.68\);/g,
  'border: 1px solid rgba(255, 255, 255, 0.12);'
);

fs.writeFileSync(cssPath, content, 'utf8');
console.log('index.css dark theme successfully applied.');
