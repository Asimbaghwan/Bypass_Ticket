'use strict';

const { contextBridge, ipcRenderer } = require('electron');

const PLATFORM_LABELS = {
  win32: 'Windows',
  darwin: 'macOS',
  linux: 'Linux',
};

contextBridge.exposeInMainWorld('bypassDesktop', {
  isDesktop: true,
  platform: process.platform,
  platformLabel: PLATFORM_LABELS[process.platform] || process.platform,
  printHtml: (html, pageSize) => ipcRenderer.invoke('bypass:print-html', html, pageSize),
  openExternal: (url) => ipcRenderer.invoke('bypass:open-external', url),
});
