'use strict';

// WorkBuddy 桌面端的数据位置。
// WorkBuddy 5.13 起把登录信息从 %LOCALAPPDATA%\CodeBuddyExtension\Data\Public\auth
// 迁移到用户目录下的 .workbuddy/auth，两处都要兼容。
const fs = require('fs');
const os = require('os');
const path = require('path');

const home = os.homedir();

function localSupportRoot() {
  if (process.platform === 'win32') return process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
  if (process.platform === 'darwin') return path.join(home, 'Library', 'Application Support');
  return process.env.XDG_DATA_HOME || path.join(home, '.local', 'share');
}

const AUTH_DIR = path.join(localSupportRoot(), 'CodeBuddyExtension', 'Data', 'Public', 'auth');
const DATA_ROOT = path.join(home, '.workbuddy');
const AUTH_FILE = 'workbuddy-desktop.info';

function fileStat(file) {
  try {
    const stat = fs.statSync(file);
    return stat.isFile() ? stat : null;
  } catch (_) {
    return null;
  }
}

function dirExists(dir) {
  try { return fs.statSync(dir).isDirectory(); } catch (_) { return false; }
}

// 读取时取两处里最新的一份；都不存在时优先落到 WorkBuddy 当前使用的目录（新目录优先）。
function resolveAuthFile(dirs, name) {
  const candidates = dirs.map((dir) => path.join(dir, name));
  let newest = '';
  let newestAt = -1;
  for (const file of candidates) {
    const stat = fileStat(file);
    if (stat && stat.mtimeMs > newestAt) {
      newest = file;
      newestAt = stat.mtimeMs;
    }
  }
  if (newest) return newest;
  for (const dir of dirs) {
    if (dirExists(dir)) return path.join(dir, name);
  }
  return candidates[0];
}

function profile() {
  return {
    id: 'cn',
    name: 'WorkBuddy',
    dataRoot: DATA_ROOT,
    authFile: resolveAuthFile([path.join(DATA_ROOT, 'auth'), AUTH_DIR], AUTH_FILE),
    sessionDb: path.join(DATA_ROOT, 'workbuddy.db'),
    modelsFile: path.join(DATA_ROOT, 'models.json'),
    settingsFile: path.join(DATA_ROOT, 'settings.json'),
    apiHost: 'https://www.codebuddy.cn',
    region: 'cn',
  };
}

module.exports = { profile, AUTH_DIR };
