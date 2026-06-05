const fs = require('fs');
const path = require('path');

function replacePxInFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace px with rem
    content = content.replace(/(\d+)px/g, (match, p1) => {
        const val = parseInt(p1, 10);
        if (val === 1) return '0.1rem';
        return (val / 16) + 'rem';
    });

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${filePath}`);
}

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            walkDir(fullPath);
        } else if (fullPath.endsWith('.css')) {
            replacePxInFile(fullPath);
        }
    }
}

walkDir(path.join(__dirname, 'src', 'app'));
console.log('Done replacing px units.');
