const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({testDir:'./tests/apcs',testMatch:'*.spec.js',fullyParallel:false,workers:1,timeout:180000,reporter:[['list']],use:{browserName:'chromium',headless:true,screenshot:'only-on-failure'}});
