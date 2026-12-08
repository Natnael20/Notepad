module.exports = {
  apps: [{
    name: 'electron',
    script: 'cmd',
    args: ['/c', 'npx electron .'],
    windowsHide: false,
  }]
};