#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

async function createDownload() {
  const projectRoot = process.cwd();
  const outDir = path.join(projectRoot, 'out');
  
  if (!fs.existsSync(outDir)) {
    console.error('❌ No build found. Please run a build first.');
    process.exit(1);
  }
  
  const timestamp = new Date().toISOString().split('T')[0];
  const outputFile = path.join(projectRoot, `boucherie-production-${timestamp}.tar.gz`);
  
  console.log('📦 Creating archive...');
  console.log('From:', outDir);
  console.log('To:', outputFile);
  
  return new Promise((resolve, reject) => {
    const child = spawn('tar', ['-czf', outputFile, '-C', outDir, '.'], {
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    let stderr = '';
    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    child.stdout.on('data', (data) => {
      process.stdout.write(data);
    });
    
    child.on('close', (code) => {
      if (code !== 0) {
        console.error(`❌ tar command failed with code ${code}: ${stderr}`);
        reject(new Error(`tar failed with code ${code}`));
      } else {
        const stats = fs.statSync(outputFile);
        console.log(`✅ Archive created successfully: ${outputFile}`);
        console.log(`📊 Size: ${(stats.size / 1024).toFixed(1)} KB`);
        resolve(outputFile);
      }
    });
    
    child.on('error', (error) => {
      console.error('❌ Failed to create archive:', error.message);
      reject(error);
    });
  });
}

if (require.main === module) {
  createDownload().catch(console.error);
}

module.exports = createDownload;
