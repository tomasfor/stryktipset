const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const sourcePath = path.join(projectRoot, 'amplify_outputs.json');
const destinationPath = path.join(projectRoot, 'src', 'amplify_outputs.json');

if (fs.existsSync(sourcePath)) {
  fs.copyFileSync(sourcePath, destinationPath);
} else if (!fs.existsSync(destinationPath)) {
  throw new Error(
    'amplify_outputs.json was not found. Run npm run sandbox or deploy the Amplify backend.'
  );
}
