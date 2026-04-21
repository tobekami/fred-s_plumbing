const fs = require('fs');
const content = fs.readFileSync('Freds Plumbing.html', 'utf8');
const match = content.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/);
if (match) {
  const jsonStr = match[1].trim();
  const html = JSON.parse(jsonStr);
  fs.writeFileSync('unbundled.html', html);
  console.log('Saved to unbundled.html');
} else {
  console.log('No match');
}
